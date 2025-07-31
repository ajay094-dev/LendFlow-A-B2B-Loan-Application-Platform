import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function AdminDashboard() {
    const { data: applications, isLoading, isError } = useQuery('allApplications', async () => {
        const { data } = await axios.get('/api/admin/applications/');
        return data;
    });

    if (isLoading) return <div>Loading applications...</div>;
    if (isError) return <div>An error occurred fetching applications.</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard: All Applications</h1>
            <div className="bg-white p-4 rounded-lg shadow-md">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="p-2">App ID</th>
                            <th className="p-2">User ID</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Submitted On</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.map(app => (
                            <tr key={app.id} className="border-b hover:bg-gray-50">
                                <td className="p-2 font-semibold">{app.id}</td>
                                <td className="p-2">{app.user}</td>
                                <td className="p-2">{app.status}</td>
                                <td className="p-2">{new Date(app.created_at).toLocaleDateString()}</td>
                                <td className="p-2">
                                    <Link 
                                        to={`/admin/application/${app.id}`} 
                                        className="text-blue-600 font-semibold hover:underline"
                                    >
                                        View Details
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}