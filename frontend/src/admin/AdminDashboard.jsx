import React, { useState, useMemo } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

// --- Reusable Components for the Dashboard ---
const StatCard = ({ title, value, color }) => (
    <motion.div 
        className={`bg-white p-6 rounded-lg shadow-lg border-l-4 ${color}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
    >
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
    </motion.div>
);

const StatusBadge = ({ status }) => {
    const colors = {
        DRAFT: 'bg-gray-100 text-gray-600',
        SUBMITTED: 'bg-blue-100 text-blue-600',
        UNDER_REVIEW: 'bg-yellow-100 text-yellow-600',
        APPROVED: 'bg-green-100 text-green-600',
        REJECTED: 'bg-red-100 text-red-600',
    };
    return (
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${colors[status] || 'bg-gray-100'}`}>
            {status.replace(/_/g, ' ')}
        </span>
    );
};

export default function AdminDashboard() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const { data: applications, isLoading, isError } = useQuery('allApplications', async () => {
        const { data } = await axios.get('/api/admin/applications/');
        return data;
    });

    // Memoized filtering to improve performance
    const filteredApplications = useMemo(() => {
        if (!applications) return [];
        return applications
            .filter(app => statusFilter === 'ALL' || app.status === statusFilter)
            .filter(app => 
                String(app.id).includes(searchTerm.toLowerCase()) || 
                String(app.user).includes(searchTerm.toLowerCase())
            );
    }, [applications, searchTerm, statusFilter]);

    if (isLoading) return <div className="p-8">Loading applications...</div>;
    if (isError) return <div className="p-8">An error occurred fetching applications.</div>;

    const totalApps = applications.length;
    const submittedApps = applications.filter(a => a.status === 'SUBMITTED').length;
    const approvedApps = applications.filter(a => a.status === 'APPROVED').length;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="text-3xl font-bold mb-6 text-neutral-dark">Admin Dashboard</h1>
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total Applications" value={totalApps} color="border-blue-500" />
                <StatCard title="Pending Review" value={submittedApps} color="border-yellow-500" />
                <StatCard title="Approved" value={approvedApps} color="border-green-500" />
            </div>

            {/* Filters and Table */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <input 
                        type="text"
                        placeholder="Search by App ID or User ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-4 py-2 border rounded-md w-1/3"
                    />
                    <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border rounded-md"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="DRAFT">Draft</option>
                        <option value="SUBMITTED">Submitted</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="APPROVED">Approved</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50">
                            <tr className="border-b">
                                <th className="p-3 font-semibold text-gray-600">App ID</th>
                                <th className="p-3 font-semibold text-gray-600">User ID</th>
                                <th className="p-3 font-semibold text-gray-600">Status</th>
                                <th className="p-3 font-semibold text-gray-600">Submitted On</th>
                                <th className="p-3 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredApplications.map((app, index) => (
                                <motion.tr 
                                    key={app.id} 
                                    className="border-b hover:bg-gray-50"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <td className="p-3 font-semibold">{app.id}</td>
                                    <td className="p-3">{app.user}</td>
                                    <td className="p-3"><StatusBadge status={app.status} /></td>
                                    <td className="p-3">{new Date(app.created_at).toLocaleDateString()}</td>
                                    <td className="p-3">
                                        <Link 
                                            to={`/admin/application/${app.id}`} 
                                            className="bg-brand-blue text-purple-600 px-3 py-1 rounded-md text-sm font-semibold hover:bg-brand-purple-300 transition-colors"
                                        >
                                            View Details
                                        </Link>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </motion.div>
    );
}