import React from 'react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ReactGA from 'react-ga4';

const passwordSchema = yup.object({
    password1: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
    password2: yup.string().oneOf([yup.ref('password1'), null], 'Passwords must match').required('Please confirm your password'),
});


export default function PrequalificationResultPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { refetchUser, isAuthenticated } = useAuth();
    const result = location.state?.result;

    const [registrationComplete, setRegistrationComplete] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(passwordSchema),
    });

    // -- GA4 EVENT: Track when the result page is viewed --
    useEffect(() => {
        if (result) {
            ReactGA.event({
                category: 'Prequalification Funnel',
                action: 'view_prequal_results',
                label: result.is_eligible ? 'Eligible' : 'Not Eligible',
                // You can also send the eligible amount as a value
                value: result.is_eligible ? parseFloat(result.eligible_amount) : 0
            });
        }
    }, [result]); 

    const { mutate: completeRegistration, isLoading } = useMutation(
        (data) => axios.post('/api/auth/complete-registration/', data),
        {
            onSuccess: async () => {
                // -- GA4 EVENT: Track successful account creation (a key conversion) --
                ReactGA.event({
                    category: "Prequalification Funnel",
                    action: "generate_lead",
                    label: "Successful Account Creation",
                });
                setTimeout(() => {
                    refetchUser().then(() => {
                        setRegistrationComplete(true);
                    });
                }, 500);
            },
            onError: (error) => {
                ReactGA.event({
                    category: "Prequalification Funnel",
                    action: "generate_lead_failed",
                    label: error.response?.data?.error || "Unknown registration error",
                });
                alert(error.response?.data?.error || "An error occurred.");
            },
        }
    );

    useEffect(() => {
        // We only navigate AFTER registration is complete AND the user is authenticated.
        if (registrationComplete && isAuthenticated) {
            navigate('/loan/step-1');
        }
    }, [registrationComplete, isAuthenticated, navigate]);

    const onPasswordSubmit = (data) => {
        completeRegistration({
            prequalification_id: result.prequalification_id,
            password1: data.password1,
            password2: data.password2,
        });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-lg p-8 space-y-4 text-center bg-white rounded-lg shadow-md">
                {result.is_eligible ? (
                    <>
                        <h2 className="text-2xl font-bold text-purple-600">🎉 Congratulations! You're Pre-Qualified!</h2>
                        <p className="text-gray-700">You are eligible for a loan up to:</p>
                        <p className="text-4xl font-bold text-gray-900">${new Intl.NumberFormat().format(result.eligible_amount)}</p>
                        <hr className="my-6"/>
                        <h3 className="text-xl font-semibold">Create Your Account to Continue</h3>
                        <p className="text-sm text-gray-500">Just create a password to save your progress and continue.</p>

                        <form onSubmit={handleSubmit(onPasswordSubmit)} className="text-left space-y-4 pt-4">
                            <div>
                                <label className="block font-medium">Password</label>
                                <input type="password" {...register('password1')} className="w-full px-3 py-2 border rounded" />
                                {errors.password1 && <p className="text-red-500 text-sm">{errors.password1.message}</p>}
                            </div>
                            <div>
                                <label className="block font-medium">Confirm Password</label>
                                <input type="password" {...register('password2')} className="w-full px-3 py-2 border rounded" />
                                {errors.password2 && <p className="text-red-500 text-sm">{errors.password2.message}</p>}
                            </div>
                            <button type="submit" disabled={isLoading} className="w-full px-4 py-2 mt-4 font-bold text-white bg-purple-600 rounded hover:bg-purple-700 disabled:bg-gray-400">
                                {isLoading ? 'Creating Account...' : 'Complete Application'}
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <h2 className="text-2xl font-bold text-red-600">We Can't Pre-Qualify You at This Time</h2>
                        <p className="text-gray-700">Unfortunately, we were unable to pre-qualify you for a loan. The reason is:</p>
                        <p className="p-3 mt-2 text-sm text-yellow-800 bg-yellow-100 rounded-md">
                            {result.rejection_reason}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}