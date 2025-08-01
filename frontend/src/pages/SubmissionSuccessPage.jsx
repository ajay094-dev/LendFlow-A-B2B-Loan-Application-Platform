import React from 'react';
import { Link } from 'react-router-dom';

export default function SubmissionSuccessPage() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 text-center bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-purple-600">✅ Application Submitted!</h2>
                <p className="text-gray-700">
                    Thank you. We have received your loan application and will begin our review process. We will contact you with an update shortly.
                </p>
                <Link to="/dashboard" className="font-medium text-purple-600 hover:underline">
                    Go to Your Dashboard
                </Link>
            </div>
        </div>
    );
}