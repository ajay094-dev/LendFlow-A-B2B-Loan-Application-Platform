import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function EmailVerificationPage() {
    const { key } = useParams(); // Gets the ':key' from the URL
    const navigate = useNavigate();
    const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const verifyEmail = async () => {
            try {
                // The endpoint that dj-rest-auth provides for verification
                await axios.post('/api/auth/registration/verify-email/', { key });
                setStatus('success');
                // Automatically redirect to login after 3 seconds
                setTimeout(() => navigate('/login'), 3000);
            } catch (error) {
                setStatus('error');
                setErrorMessage(error.response?.data?.detail || 'Verification failed. The link may be expired or invalid.');
            }
        };

        if (key) {
            verifyEmail();
        }
    }, [key, navigate]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 text-center bg-white rounded-lg shadow-md">
                {status === 'verifying' && (
                    <>
                        <h2 className="text-2xl font-bold">Verifying Your Email...</h2>
                        <p>Please wait a moment.</p>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <h2 className="text-2xl font-bold text-purple-600">✅ Success!</h2>
                        <p>Your email has been verified. Redirecting you to the login page...</p>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <h2 className="text-2xl font-bold text-red-600">❌ Verification Failed</h2>
                        <p className="text-gray-600">{errorMessage}</p>
                        <Link to="/login" className="font-medium text-purple-600 hover:underline">
                            Go to Login
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}