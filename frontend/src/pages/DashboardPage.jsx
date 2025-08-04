import React, {useEffect} from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; 
import ReactGA from 'react-ga4';

// Component for when the user has submitted applications 
const ApplicationList = () => {
    const { data: applications, isLoading, isError } = useQuery('applications', async () => {
        const { data } = await axios.get('/api/applications/');
        return data;
    });

    useEffect(() => {
        if (applications) {
            ReactGA.event({
                category: 'User Engagement',
                action: 'view_dashboard',
                label: applications.status,
            });
        }
    }, [applications]); // This runs when the applications data is loaded


    if (isLoading) return <div>Loading applications...</div>;
    if (isError) return <div>An error occurred fetching your applications.</div>;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-4">Your Loan Applications</h2>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="p-2">ID</th>
                            <th className="p-2">Business Name</th>
                            <th className="p-2">Amount</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Date Submitted</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map(app => (
                            <tr key={app.id} className="border-b last:border-b-0">
                                <td className="p-2">{app.id}</td>
                                <td className="p-2">{app.business_name}</td>
                                <td className="p-2">${new Intl.NumberFormat().format(app.loan_amount)}</td>
                                <td className="p-2">
                                    <span className="px-2 py-1 text-sm font-semibold text-purple-800 bg-purple-100 rounded-full">
                                        {app.status}
                                    </span>
                                </td>
                                <td className="p-2">{new Date(app.created_at).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Component for when the user is pre-qualified but hasn't applied
const PrequalifiedPrompt = ({ prequalAmount }) => {
    const { user } = useAuth();
    const userName = user?.name || 'there';

    return (
        <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Welcome back, {userName}!</h2>
            <div className="bg-white p-8 rounded-lg shadow-md">
                <p className="text-lg text-gray-800 mb-2">
                    Congratulations! You are pre-qualified for up to
                </p>
                <p className="text-4xl font-bold text-purple-600 mb-6">
                    ${new Intl.NumberFormat().format(prequalAmount)}
                </p>
                <Link
                    to="/loan/step-1"
                    className="bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700"
                >
                    Start Full Application
                </Link>
            </div>
        </div>
    );
};

// Component for a brand new user (no change)
const StartApplicationPrompt = () => { 
    <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Welcome!</h2>
        <div className="bg-white p-8 rounded-lg shadow-md">
            <p className="text-gray-700 mb-6">You have no submitted applications. Get started by seeing if you pre-qualify.</p>
            <Link
                to="/prequalification"
                className="bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700"
            >
                Start Prequalification
            </Link>
        </div>
    </div>
 };


export default function DashboardPage() {
    const { data: statusData, isLoading } = useQuery('applicationStatus', async () => {
        // This now calls the updated endpoint
        const { data } = await axios.get('/api/application-status/');
        return data;
    });

    if (isLoading) {
        return <div className="p-8">Loading dashboard...</div>;
    }

    const renderContent = () => {
        switch (statusData?.status) {
            case 'HAS_APPLICATIONS':
                return <ApplicationList />;
            case 'PREQUALIFIED':
                return <PrequalifiedPrompt prequalAmount={statusData.prequal_amount} />;
            case 'NEW_USER':
            default:
                return <StartApplicationPrompt />;
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                {renderContent()}
            </div>
        </div>
    );
}