import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from '../context/AuthContext';
import ReactGA from 'react-ga4';
// Validation schema for the login form
const schema = yup.object({
    email: yup.string().email('Must be a valid email').required('Email is required'),
    password: yup.string().required('Password is required'),
});

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [apiError, setApiError] = useState(null);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(schema),
    });

    const onSubmit = async (data) => {
        try {
            setApiError(null);
            const user = await login(data.email, data.password); 

            ReactGA.event({
                category: 'User Engagement',
                action: 'login',
                label: user.is_staff ? 'Admin Login' : 'User Login',
            });

            if (user.is_staff) {
                navigate('/admin/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (error) {
            setApiError('Invalid email or password. Please try again.');
            console.error('Login failed:', error);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center">Log In</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {apiError && <p className="p-3 text-sm text-red-700 bg-red-100 rounded-md">{apiError}</p>}
                    <div>
                        <label className="block font-medium">Email</label>
                        <input
                            type="email"
                            {...register('email')}
                            className="w-full px-3 py-2 border rounded"
                        />
                        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                    </div>
                    <div>
                        <label className="block font-medium">Password</label>
                        <input
                            type="password"
                            {...register('password')}
                            className="w-full px-3 py-2 border rounded"
                        />
                        {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
                    </div>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full px-4 py-2 font-bold text-white bg-purple-600 rounded hover:bg-purple-700 disabled:bg-gray-400"
                    >
                        {isSubmitting ? 'Logging in...' : 'Log In'}
                    </button>
                </form>
            </div>
        </div>
    );
}