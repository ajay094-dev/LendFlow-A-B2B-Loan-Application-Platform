import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import ReactGA from 'react-ga4';

export default function StepNavigation({ backPath, nextDisabled }) {
    const navigate = useNavigate();
    const location = useLocation();
    const handleSaveAndExit = () => {
        // 4. Fire the GA event
        ReactGA.event({
            category: 'Main Application Funnel',
            action: 'save_and_exit',
            label: `Exited from: ${location.pathname}`, // Track which step they left from
        });
        navigate('/dashboard');
    };

    return (
        <div className="flex justify-between items-center pt-8 mt-8 border-t">
            <button
                type="button"
                onClick={() => navigate(backPath)}
                className="font-semibold text-gray-700 hover:text-gray-900"
            >
                Back
            </button>
            <div className="flex items-center space-x-4">
                <button
                    type="button"
                    onClick={handleSaveAndExit}
                    className="font-semibold text-gray-700 hover:text-gray-900"
                >
                    Save & Exit
                </button>
                <button
                    type="submit" // This button submits the form
                    disabled={nextDisabled}
                    className="bg-purple-500 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700 disabled:bg-gray-400"
                >
                    Next
                </button>
            </div>
        </div>
    );
}