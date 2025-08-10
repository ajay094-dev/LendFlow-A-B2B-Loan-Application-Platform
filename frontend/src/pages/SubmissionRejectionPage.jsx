import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function SubmissionRejectionPage() {
    const location = useLocation();
    const reason = location.state?.reason || "Based on the information provided, we are unable to offer you funding at this time.";

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 text-center bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-red-600"> Application Not Approved</h2>
                <p className="text-gray-700">
                    Thank you for your interest. Unfortunately, we were unable to approve your application.
                </p>
                <div className="p-3 mt-2 text-sm text-yellow-800 bg-yellow-100 rounded-md">
                    <p className="font-semibold">Reason:</p>
                    <p>{reason}</p>
                </div>
                <Link to="/dashboard" className="font-medium text-blue-600 hover:underline">
                    Return to Dashboard
                </Link>
            </div>
        </div>
    );
}