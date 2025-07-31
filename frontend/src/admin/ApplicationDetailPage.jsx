import React from 'react';
import { useQuery } from 'react-query';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const DetailSection = ({ title, data }) => {
    const renderValue = (value) => {
        if (Array.isArray(value)) {
            return (
                <div className="pl-4 mt-1 space-y-2">
                    {value.map((item, index) => (
                        <div key={index} className="p-2 border rounded bg-gray-50">
                            {renderValue(item)} 
                        </div>
                    ))}
                </div>
            );
        }
        if (typeof value === 'object' && value !== null) {
            return (
                <div className="space-y-1">
                    {Object.entries(value).map(([k, v]) => (
                        <div key={k} className="flex">
                            <span className="font-semibold text-gray-500 capitalize w-1/3">{k.replace(/_/g, ' ')}:</span>
                            <span className="text-gray-800 break-all">{String(v)}</span>
                        </div>
                    ))}
                </div>
            );
        }
        return String(value);
    };

    return (
        <div className="mb-6">
            <h2 className="text-xl font-semibold border-b pb-2 mb-4">{title}</h2>
            {data ? (
                Object.entries(data).map(([key, value]) => (
                    <div key={key} className="flex flex-col mb-2 text-sm">
                        <span className="font-semibold text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                        <div className="text-gray-800">{renderValue(value)}</div>
                    </div>
                ))
            ) : (
                <p className="text-gray-500">No data for this section yet.</p>
            )}
        </div>
    );
};


export default function ApplicationDetailPage() {
    const { id } = useParams();

    const { data: application, isLoading, isError } = useQuery(
        ['applicationDetail', id], 
        async () => {
            const { data } = await axios.get(`/api/admin/applications/${id}/`);
            return data;
        },
        {
            enabled: !!id, 
        }
    );

    if (isLoading) return <div>Loading application details...</div>;
    if (isError) return <div>An error occurred fetching the application.</div>;
    if (!application) return <div>No application data found.</div>;

    return (
        <div>
            <Link to="/admin/dashboard" className="text-blue-600 hover:underline mb-4 block">&larr; Back to Dashboard</Link>
            <h1 className="text-3xl font-bold mb-6">Application Details for User #{application.user}</h1>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <DetailSection title="Funding Information" data={application.funding_info} />
                <DetailSection title="Company Information" data={application.company_info} />
                <DetailSection title="Financial Information" data={application.financial_info} />
                <DetailSection title="Ownership Information" data={application.ownership_info} />
            </div>
        </div>
    );
}