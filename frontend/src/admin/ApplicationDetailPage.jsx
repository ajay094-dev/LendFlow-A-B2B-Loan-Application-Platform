// import React, { useState } from 'react';
// import { useQuery, useMutation, useQueryClient } from 'react-query';
// import { useParams, Link } from 'react-router-dom';
// import axios from 'axios';
// import { motion, AnimatePresence } from 'framer-motion';

// // --- Reusable Accordion Component ---
// const AccordionSection = ({ title, children, defaultOpen = false }) => {
//     const [isOpen, setIsOpen] = useState(defaultOpen);

//     return (
//         <div className="border-b">
//             <button
//                 onClick={() => setIsOpen(!isOpen)}
//                 className="w-full flex justify-between items-center p-4 text-left font-semibold text-lg hover:bg-gray-50"
//             >
//                 {title}
//                 <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>
//                     &#9660; {/* Down arrow */}
//                 </motion.span>
//             </button>
//             <AnimatePresence>
//                 {isOpen && (
//                     <motion.div
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: 'auto', opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         transition={{ duration: 0.3 }}
//                         className="overflow-hidden"
//                     >
//                         <div className="p-4 bg-gray-50">
//                             {children}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// };

// // --- Reusable component to display a single piece of data ---
// const DetailItem = ({ label, value }) => {
//     const formattedLabel = label.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
//     const formattedValue = value === null || value === undefined ? 'N/A' : String(value);

//     return (
//         <div className="py-2">
//             <p className="text-sm font-medium text-gray-500">{formattedLabel}</p>
//             <p className="text-md text-gray-900">{formattedValue}</p>
//         </div>
//     );
// };

// export default function ApplicationDetailPage() {
//     const { id } = useParams();
//     const queryClient = useQueryClient();

//     const { data: application, isLoading, isError } = useQuery(
//         ['applicationDetail', id],
//         async () => {
//             const { data } = await axios.get(`/api/admin/applications/${id}/`);
//             return data;
//         },
//         { enabled: !!id }
//     );
    
//     // Mutation for updating the application status
//     const { mutate: updateStatus } = useMutation(
//         (newStatus) => axios.patch(`/api/admin/applications/${id}/`, { status: newStatus }),
//         {
//             onSuccess: () => {
//                 queryClient.invalidateQueries(['applicationDetail', id]);
//                 queryClient.invalidateQueries('allApplications');
//             }
//         }
//     );

//     if (isLoading) return <div>Loading application details...</div>;
//     if (isError) return <div>An error occurred fetching the application.</div>;
//     if (!application) return <div>No application data found.</div>;

//     return (
//         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
//             <Link to="/admin/dashboard" className="text-purple-600 hover:underline mb-4 block">&larr; Back to Dashboard</Link>
            
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//                 {/* Main Content */}
//                 <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
//                     <h1 className="text-3xl font-bold text-purple-800 mb-6">Application #{application.id}</h1>
//                     <div className="rounded-lg border overflow-hidden">
//                         <AccordionSection title="Funding Information" defaultOpen={true}>
//                             <div className="grid grid-cols-2 gap-4">
//                                 {application.funding_info && Object.entries(application.funding_info).map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
//                             </div>
//                         </AccordionSection>
//                         <AccordionSection title="Company Information">
//                              <div className="grid grid-cols-2 gap-4">
//                                 {application.company_info && Object.entries(application.company_info).map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
//                             </div>
//                         </AccordionSection>
//                         <AccordionSection title="Financial Information">
//                             <div className="grid grid-cols-2 gap-4">
//                                 {/* Render all financial info EXCEPT for the complex debt_details array */}
//                                 {application.financial_info && Object.entries(application.financial_info)
//                                     .filter(([key]) => key !== 'debt_details')
//                                     .map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
//                             </div>
                            
//                             {/* Add special rendering logic just for the debt_details array */}
//                             {application.financial_info?.debt_details?.length > 0 && (
//                                 <div className="mt-4">
//                                     <h4 className="font-semibold text-gray-500 mb-2 text-sm">Debt Details</h4>
//                                     <div className="space-y-2">
//                                         {application.financial_info.debt_details.map((debt, index) => (
//                                             <div key={index} className="p-3 border rounded bg-white grid grid-cols-2 gap-4">
//                                                 <DetailItem label="Lender Name" value={debt.lender_name} />
//                                                 <DetailItem label="Remaining Balance" value={debt.remaining_balance} />
//                                             </div>
//                                         ))}
//                                     </div>
//                                 </div>
//                             )}
//                         </AccordionSection>
//                         <AccordionSection title="Ownership Information">
//                             {application.ownership_info?.owners?.map((owner, index) => (
//                                 <div key={index} className="mb-4 p-4 bg-white rounded border">
//                                     <h4 className="font-semibold mb-2">Owner #{index + 1}</h4>
//                                     <div className="grid grid-cols-2 gap-x-4 gap-y-2">
//                                         {Object.entries(owner).map(([key, value]) => <DetailItem key={key} label={key} value={value} />)}
//                                     </div>
//                                 </div>
//                             ))}
//                         </AccordionSection>
//                     </div>
//                 </div>

//                 {/* Sidebar */}
//                 <div className="bg-white p-6 rounded-lg shadow-md h-fit">
//                     <h2 className="text-xl font-semibold mb-4">Application Status</h2>
//                     <p className="text-3xl font-bold text-purple-600 mb-6">{application.status}</p>

//                     <h3 className="font-semibold mb-2">Update Status</h3>
//                     <div className="flex flex-col space-y-2">
//                         <button onClick={() => updateStatus('UNDER_REVIEW')} className="bg-yellow-500 text-white font-bold py-2 px-4 rounded hover:bg-yellow-600">Mark as Under Review</button>
//                         <button onClick={() => updateStatus('APPROVED')} className="bg-purple-500 text-white font-bold py-2 px-4 rounded hover:bg-purple-600">Approve</button>
//                         <button onClick={() => updateStatus('REJECTED')} className="bg-red-500 text-white font-bold py-2 px-4 rounded hover:bg-red-600">Reject</button>
//                     </div>
//                 </div>
//             </div>
//         </motion.div>
//     );
// }

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);

const StatusIcon = ({ status }) => {
    const iconStyles = "h-5 w-5 mr-2 inline";
    switch (status) {
        case 'APPROVED':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${iconStyles} text-purple-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
        case 'UNDER_REVIEW':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${iconStyles} text-yellow-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
        case 'REJECTED':
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${iconStyles} text-red-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
        default:
            return <svg xmlns="http://www.w3.org/2000/svg" className={`${iconStyles} text-gray-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.79 4 4s-1.79 4-4 4c-1.742 0-3.223-.835-3.772-2" /></svg>;
    }
};

const formatLabel = (key) => {
    const customLabels = {
        id: 'ID',
        dob: 'Date of Birth',
        ssn: 'SSN',
        zipCode: 'Zip Code',
        tax_id_number: 'Tax ID (EIN/SSN)',
        date_business_started: 'Business Start Date',
        is_franchise: 'Is this a franchise?',
        has_outstanding_debt: 'Has Outstanding Debt?',
        accepts_credit_cards: 'Accepts Credit Cards?',
        ownershipPercentage: 'Ownership'
    };
    return customLabels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const formatValue = (key, value) => {
    if (value === null || value === undefined || value === '') return 'N/A';

    const currencyKeys = ['loan_amount', 'revenue_last_12_months', 'expenses_last_12_months', 'remaining_balance'];
    if (currencyKeys.includes(key) && !isNaN(Number(value))) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(value);
    }

    const dateKeys = ['date_business_started', 'dob', 'created_at', 'updated_at'];
    if (dateKeys.includes(key)) {
        const date = new Date(value);
        if (!isNaN(date)) {
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            });
        }
    }
    
    const phoneKeys = ['business_phone_number', 'mobileNumber'];
    if (phoneKeys.includes(key)) {
        const cleaned = ('' + value).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return '(' + match[1] + ') ' + match[2] + '-' + match[3];
        }
        return value;
    }
    
    if (key === 'ownershipPercentage') {
        return `${value}%`;
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    if (Array.isArray(value)) {
        return value.join(', ');
    }

    if (key === 'ssn' || key === 'tax_id_number') {
        const strValue = String(value);
        return `***-**-${strValue.slice(-4)}`;
    }
    
    if (key === 'bank_statements_b64' || key === 'bank_connection_ref') {
        return value ? 'Provided' : 'Not Provided';
    }

    return String(value);
};

const AccordionSection = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border-b last:border-b-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 text-left font-semibold text-lg text-gray-800 hover:bg-gray-50 focus:outline-none"
            >
                {title}
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>
                    <ChevronDownIcon />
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
                        <div className="p-4 bg-gray-50/50">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const DetailItem = ({ itemKey, itemValue }) => {
    if (itemValue === null || itemValue === undefined) return null;

    return (
        <div className="py-2">
            <p className="text-sm font-medium text-gray-500">{formatLabel(itemKey)}</p>
            <p className="text-md text-gray-900 break-words">{formatValue(itemKey, itemValue)}</p>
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
        { 
            enabled: !!id,
        }
    );

    const { mutate: updateStatus } = useMutation(
        (newStatus) => axios.patch(`/api/admin/applications/${id}/`, { status: newStatus }),
        {
            onSuccess: (data) => {
                queryClient.setQueryData(['applicationDetail', id], data);
                queryClient.invalidateQueries('allApplications');
            },
            onMutate: async (newStatus) => {
                await queryClient.cancelQueries(['applicationDetail', id]);
                const previousApplication = queryClient.getQueryData(['applicationDetail', id]);
                queryClient.setQueryData(['applicationDetail', id], old => ({ ...old, status: newStatus }));
                return { previousApplication };
            },
            onError: (err, newStatus, context) => {
                queryClient.setQueryData(['applicationDetail', id], context.previousApplication);
            },
            onSettled: () => {
                queryClient.invalidateQueries(['applicationDetail', id]);
            }
        }
    );

    if (isLoading) return <div className="text-center p-10">Loading application details...</div>;
    if (isError) return <div className="text-center p-10 text-red-600">An error occurred fetching the application.</div>;
    if (!application) return <div className="text-center p-10">No application data found.</div>;

    const statusClasses = {
        SUBMITTED: 'text-blue-600 bg-blue-100',
        UNDER_REVIEW: 'text-yellow-600 bg-yellow-100',
        APPROVED: 'text-purple-600 bg-purple-100',
        REJECTED: 'text-red-600 bg-red-100',
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto p-4">
            <Link to="/admin/dashboard" className="text-purple-600 hover:underline mb-6 inline-block">&larr; Back to Dashboard</Link>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 bg-white rounded-lg shadow-md">
                    <div className="p-6 border-b">
                         <h1 className="text-3xl font-bold text-gray-800">
                           {application.funding_info.business_name}
                         </h1>
                         <p className="text-md text-gray-500">Application #{application.id}</p>
                    </div>
                    <div className="rounded-b-lg overflow-hidden">
                        <AccordionSection title="Funding Information" defaultOpen={true}>
                            <div className="grid md:grid-cols-2 gap-x-6">
                                {application.funding_info && Object.entries(application.funding_info).map(([key, value]) => <DetailItem key={key} itemKey={key} itemValue={value} />)}
                            </div>
                        </AccordionSection>
                        <AccordionSection title="Company Information">
                             <div className="grid md:grid-cols-2 gap-x-6">
                                {application.company_info && Object.entries(application.company_info).map(([key, value]) => <DetailItem key={key} itemKey={key} itemValue={value} />)}
                            </div>
                        </AccordionSection>
                        <AccordionSection title="Financial Information">
                             <div className="grid md:grid-cols-2 gap-x-6">
                                {application.financial_info && Object.entries(application.financial_info)
                                    .filter(([key]) => key !== 'debt_details')
                                    .map(([key, value]) => <DetailItem key={key} itemKey={key} itemValue={value} />)}
                            </div>
                            {application.financial_info?.debt_details?.length > 0 && (
                                <div className="mt-4 pt-4 border-t">
                                    <h4 className="text-md font-semibold text-gray-700 mb-2">Debt Details</h4>
                                    <div className="space-y-3">
                                        {application.financial_info.debt_details.map((debt, index) => (
                                            <div key={index} className="p-3 border rounded-lg bg-white grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                                                <DetailItem itemKey="lender_name" itemValue={debt.lender_name} />
                                                <DetailItem itemKey="remaining_balance" itemValue={debt.remaining_balance} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </AccordionSection>
                        <AccordionSection title="Ownership Information">
                            {application.ownership_info?.owners?.map((owner, index) => (
                                <div key={owner.id} className="mb-4 last:mb-0 p-4 bg-white rounded-lg border">
                                    <h4 className="font-semibold mb-2 text-gray-800">Owner #{index + 1} ({owner.ownershipPercentage}%)</h4>
                                    <div className="grid md:grid-cols-2 gap-x-6">
                                        {Object.entries(owner).filter(([key]) => key !== 'ownershipPercentage' && key !== 'id').map(([key, value]) => <DetailItem key={key} itemKey={key} itemValue={value} />)}
                                    </div>
                                </div>
                            ))}
                        </AccordionSection>
                        <AccordionSection title="Application Documents">
                             <div className="grid md:grid-cols-2 gap-x-6">
                                {application.document_info && Object.entries(application.document_info).map(([key, value]) => <DetailItem key={key} itemKey={key} itemValue={value} />)}
                            </div>
                        </AccordionSection>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md h-fit sticky top-6">
                    <h2 className="text-xl font-semibold mb-3 text-gray-800">Application Status</h2>
                    <div className={`text-lg font-bold p-3 rounded-md text-center mb-6 ${statusClasses[application.status] || 'text-gray-600 bg-gray-100'}`}>
                        <StatusIcon status={application.status}/>
                        {formatLabel(application.status)}
                    </div>
                    <h3 className="font-semibold mb-3 text-gray-800">Update Status</h3>
                    <div className="flex flex-col space-y-2">
                        <button onClick={() => updateStatus('UNDER_REVIEW')} className="w-full bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors disabled:bg-gray-300" disabled={application.status === 'UNDER_REVIEW'}>Mark as Under Review</button>
                        <button onClick={() => updateStatus('APPROVED')} className="w-full bg-purple-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-600 transition-colors disabled:bg-gray-300" disabled={application.status === 'APPROVED'}>Approve Application</button>
                        <button onClick={() => updateStatus('REJECTED')} className="w-full bg-red-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors disabled:bg-gray-300" disabled={application.status === 'REJECTED'}>Reject Application</button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
