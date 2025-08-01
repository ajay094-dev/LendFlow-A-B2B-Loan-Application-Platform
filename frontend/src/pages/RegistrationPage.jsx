import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from '../context/AuthContext';

// Validation schema for registration
const schema = yup.object({
    email: yup.string().email('Must be a valid email').required('Email is required'),
    password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
    password2: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match').required('Please confirm your password'),
});

export default function RegistrationPage() {
    const { register: signup } = useAuth(); // Rename register from context to avoid conflict
    const [apiError, setApiError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(schema),
    });

    const onSubmit = async (data) => {
        try {
            setApiError(null);
            setSuccessMessage(null);
            const response = await signup(data.email, data.password, data.password2);
            setSuccessMessage(response.detail || "Registration successful! Please check your email to verify your account.");
        } catch (error) {
            // Handle specific API errors, e.g., email already exists
            const errorData = error.response?.data;
            if (errorData?.email) {
                setApiError(errorData.email[0]);
            } else {
                setApiError('Registration failed. Please try again.');
            }
            console.error('Registration failed:', error);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center">Create an Account</h2>
                
                {successMessage ? (
                    <p className="p-3 text-sm text-purple-700 bg-purple-100 rounded-md text-center">{successMessage}</p>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {apiError && <p className="p-3 text-sm text-red-700 bg-red-100 rounded-md">{apiError}</p>}
                        
                        <div>
                            <label className="block font-medium">Email</label>
                            <input type="email" {...register('email')} className="w-full px-3 py-2 border rounded" />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="block font-medium">Password</label>
                            <input type="password" {...register('password')} className="w-full px-3 py-2 border rounded" />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
                        </div>

                        <div>
                            <label className="block font-medium">Confirm Password</label>
                            <input type="password" {...register('password2')} className="w-full px-3 py-2 border rounded" />
                            {errors.password2 && <p className="text-red-500 text-sm">{errors.password2.message}</p>}
                        </div>

                        <button type="submit" disabled={isSubmitting} className="w-full px-4 py-2 font-bold text-white bg-purple-600 rounded hover:bg-purple-700 disabled:bg-gray-400">
                            {isSubmitting ? 'Registering...' : 'Register'}
                        </button>
                    </form>
                )}

                <p className="text-sm text-center text-gray-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-purple-600 hover:underline">
                        Log In
                    </Link>
                </p>
            </div>
        </div>
    );
}