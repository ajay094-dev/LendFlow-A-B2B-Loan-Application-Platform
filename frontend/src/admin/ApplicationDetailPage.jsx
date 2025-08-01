import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

// --- Reusable Accordion Component ---
const AccordionSection = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border-b">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 text-left font-semibold text-lg hover:bg-gray-50"
            >
                {title}
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>
                    &#9660; {/* Down arrow */}
                </motion.span>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 bg-gray-50">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Reusable component to display a single piece of data ---
const DetailItem = ({ label, value }) => {
    const formattedLabel = label.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const formattedValue = value === null || value === undefined ? 'N/A' : String(value);

    return (
        <div className="py-2">
            <p className="text-sm font-medium text-gray-500">{formattedLabel}</p>
            <p className="text-md text-gray-900">{formattedValue}</p>
        </div>
    );
};

export default function ApplicationDetailPage() {
    const { id } = useParams();
    const queryClient = useQueryClient();

    const { data: application, isLoading, isError } = useQuery(
        ['applicationDetail', id],
        async () => {
            const { data } = await axios.get(`/api/admin/applications/${id}/`);
            return data;
        },
        { enabled: !!id }
    );
    
    // Mutation for updating the application status
    const { mutate: updateStatus } = useMutation(
        (newStatus) => axios.patch(`/api/admin/applications/${id}/`, { status: newStatus }),
        {
            onSuccess: () => {
                queryClient.invalidateQueries(['applicationDetail', id]);
                queryClient.invalidateQueries('allApplications');
            }
        }
    );

    if (isLoading) return <div>Loading application details...</div>;
    if (isError) return <div>An error occurred fetching the application.</div>;
    if (!application) return <div>No application data found.</div>;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Link to="/admin/dashboard" className="text-purple-600 hover:underline mb-4 block">&larr; Back to Dashboard</Link>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                    <h1 className="text-3xl font-bold text-purple-800 mb-6">Application #{application.id}</h1>
                    <div className="rounded-lg border overflow-hidden">
                        <AccordionSection title="Funding Information" defaultOpen={true}>
                            <div className="grid grid-cols-2 gap-4">
                                {application.funding_info && Object.entries(application.funding_info).map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
                            </div>
                        </AccordionSection>
                        <AccordionSection title="Company Information">
                             <div className="grid grid-cols-2 gap-4">
                                {application.company_info && Object.entries(application.company_info).map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
                            </div>
                        </AccordionSection>
                        <AccordionSection title="Financial Information">
                            <div className="grid grid-cols-2 gap-4">
                                {/* Render all financial info EXCEPT for the complex debt_details array */}
                                {application.financial_info && Object.entries(application.financial_info)
                                    .filter(([key]) => key !== 'debt_details')
                                    .map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
                            </div>
                            
                            {/* Add special rendering logic just for the debt_details array */}
                            {application.financial_info?.debt_details?.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="font-semibold text-gray-500 mb-2 text-sm">Debt Details</h4>
                                    <div className="space-y-2">
                                        {application.financial_info.debt_details.map((debt, index) => (
                                            <div key={index} className="p-3 border rounded bg-white grid grid-cols-2 gap-4">
                                                <DetailItem label="Lender Name" value={debt.lender_name} />
                                                <DetailItem label="Remaining Balance" value={debt.remaining_balance} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </AccordionSection>
                        <AccordionSection title="Ownership Information">
                            {application.ownership_info?.owners?.map((owner, index) => (
                                <div key={index} className="mb-4 p-4 bg-white rounded border">
                                    <h4 className="font-semibold mb-2">Owner #{index + 1}</h4>
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                        {Object.entries(owner).map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
                                    </div>
                                </div>
                            ))}
                        </AccordionSection>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="bg-white p-6 rounded-lg shadow-md h-fit">
                    <h2 className="text-xl font-semibold mb-4">Application Status</h2>
                    <p className="text-3xl font-bold text-purple-600 mb-6">{application.status}</p>

                    <h3 className="font-semibold mb-2">Update Status</h3>
                    <div className="flex flex-col space-y-2">
                        <button onClick={() => updateStatus('UNDER_REVIEW')} className="bg-yellow-500 text-white font-bold py-2 px-4 rounded hover:bg-yellow-600">Mark as Under Review</button>
                        <button onClick={() => updateStatus('APPROVED')} className="bg-purple-500 text-white font-bold py-2 px-4 rounded hover:bg-purple-600">Approve</button>
                        <button onClick={() => updateStatus('REJECTED')} className="bg-red-500 text-white font-bold py-2 px-4 rounded hover:bg-red-600">Reject</button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}