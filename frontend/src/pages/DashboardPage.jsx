// import React, { useEffect } from 'react';
// import { useQuery, useMutation, useQueryClient } from 'react-query';
// import { Link, useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import { useAuth } from '../context/AuthContext';
// import ReactGA from 'react-ga4';
// import { motion, AnimatePresence } from 'framer-motion';

// // --- Reusable Components for the Dashboard ---

// const StatusBadge = ({ status }) => {
//     const colors = {
//         DRAFT: 'bg-gray-100 text-gray-600',
//         SUBMITTED: 'bg-blue-100 text-brand-blue',
//         UNDER_REVIEW: 'bg-yellow-100 text-yellow-600',
//         APPROVED: 'bg-green-100 text-brand-green',
//         REJECTED: 'bg-red-100 text-red-600',
//     };
//     return (
//         <span className={`px-3 py-1 text-xs font-semibold rounded-full ${colors[status] || 'bg-gray-100'}`}>
//             {status.replace(/_/g, ' ')}
//         </span>
//     );
// };


// // --- ApplicationList Component ---
// const ApplicationList = () => {
//     const queryClient = useQueryClient();
//     const navigate = useNavigate();

//     const { data: applications, isLoading, isError } = useQuery('applications', async () => {
//         const { data } = await axios.get('/api/applications/');
//         return data;
//     });

//     const { mutate: deleteApplication } = useMutation(
//         (appId) => axios.delete(`/api/application/${appId}/delete/`),
//         {
//             onSuccess: () => {
//                 queryClient.invalidateQueries('applications');
//                 queryClient.invalidateQueries('applicationStatus');
//             }
//         }
//     );

//     const { mutate: createApplication, isLoading: isCreating } = useMutation(
//         () => axios.post('/api/application/create/'),
//         {
//             onSuccess: () => {
//                 queryClient.invalidateQueries('applications');
//                 queryClient.invalidateQueries('applicationStatus');
//                 navigate('/loan/step-1');
//             },
//             onError: (error) => {
//                 alert(error.response?.data?.error || "Could not start a new application.");
//             }
//         }
//     );

//     if (isLoading) return <div>Loading applications...</div>;
//     if (isError) return <div>An error occurred fetching your applications.</div>;

//     const hasDraft = applications.some(app => app.status === 'DRAFT');

//     return (
//          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
//             <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-3xl font-bold text-neutral-dark">Your Loan Applications</h2>
//                 <button
//                     onClick={() => createApplication()}
//                     disabled={hasDraft || isCreating}
//                     className="bg-brand-blue text-white font-bold py-2 px-4 rounded-md hover:bg-brand-blue-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
//                 >
//                     {isCreating ? 'Creating...' : 'Start New Application'}
//                 </button>
//             </div>
//             {hasDraft && <p className="text-sm text-yellow-700 bg-yellow-100 p-2 rounded-md mb-4">You can only have one draft at a time. Please submit or delete your current draft to start a new one.</p>}
            
//            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
//                 <table className="w-full text-left">
//                     <thead className="bg-gray-50 border-b">
//                         <tr>
//                             <th className="p-3 font-semibold text-gray-600">ID</th>
//                             <th className="p-3 font-semibold text-gray-600">Business Name</th>
//                             <th className="p-3 font-semibold text-gray-600">Amount</th>
//                             <th className="p-3 font-semibold text-gray-600">Status</th>
//                             <th className="p-3 font-semibold text-gray-600">Date</th>
//                             <th className="p-3 font-semibold text-gray-600">Actions</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         {applications.map((app, index) => (
//                             <motion.tr 
//                                 key={app.id} 
//                                 className="border-b last:border-b-0 hover:bg-gray-50"
//                                 initial={{ opacity: 0 }}
//                                 animate={{ opacity: 1 }}
//                                 transition={{ delay: index * 0.1 }}
//                             >
//                                 <td className="p-2">{app.id}</td>
//                                 <td className="p-2">{app.business_name}</td>
//                                 <td className="p-2">${new Intl.NumberFormat().format(app.loan_amount)}</td>
//                                 <td className="p-3"><StatusBadge status={app.status} /></td>
//                                 <td className="p-2">{new Date(app.created_at).toLocaleDateString()}</td>
//                                 <td className="p-2 space-x-4">
//                                     {app.status === 'DRAFT' ? (
//                                         <Link to="/loan/step-1" className="font-semibold text-green-600 hover:underline">
//                                             Continue
//                                         </Link>
//                                     ) : (
//                                         <span className="text-gray-400">View</span>
//                                     )}
//                                     <button 
//                                         onClick={() => window.confirm('Are you sure you want to delete this application? This action cannot be undone.') && deleteApplication(app.id)}
//                                         className="font-semibold text-red-600 hover:underline"
//                                     >
//                                         Delete
//                                     </button>
//                                 </td>
//                             </motion.tr>
//                         ))}
//                     </tbody>
//                 </table>
//             </div>
//         </motion.div>
//     );
// };

// // --- Other Components ---
// const PrequalifiedPrompt = ({ prequalAmount }) => {
//     const { user } = useAuth();
//     const userName = user?.name || 'there';

//     return (
//         <div className="text-center">
//             <h2 className="text-3xl font-bold mb-4">Welcome back, {userName}!</h2>
//             <div className="bg-white p-8 rounded-lg shadow-md">
//                 <p className="text-lg text-gray-800 mb-2">
//                     Congratulations! You are pre-qualified for up to
//                 </p>
//                 <p className="text-4xl font-bold text-purple-600 mb-6">
//                     ${new Intl.NumberFormat().format(prequalAmount)}
//                 </p>
//                 <Link
//                     to="/loan/step-1"
//                     className="bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700"
//                 >
//                     Start Full Application
//                 </Link>
//             </div>
//         </div>
//     );
// };

// // --- THIS COMPONENT IS NOW FIXED ---
// const StartApplicationPrompt = () => { 
//     return ( // <-- Added the missing 'return' keyword
//         <div className="text-center">
//             <h2 className="text-3xl font-bold mb-4">Welcome!</h2>
//             <div className="bg-white p-8 rounded-lg shadow-md">
//                 <p className="text-gray-700 mb-6">You have no submitted applications. Get started by seeing if you pre-qualify.</p>
//                 <Link
//                     to="/prequalification"
//                     className="bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700"
//                 >
//                     Start Prequalification
//                 </Link>
//             </div>
//         </div>
//     );
// };

// // --- Main DashboardPage Component ---
// export default function DashboardPage() {
//     const { data: statusData, isLoading } = useQuery('applicationStatus', async () => {
//         const { data } = await axios.get('/api/application-status/');
//         return data;
//     });

//     useEffect(() => {
//         if (statusData) {
//             ReactGA.event({
//                 category: 'User Engagement',
//                 action: 'view_dashboard',
//                 label: statusData.status,
//             });
//         }
//     }, [statusData]);

//     if (isLoading) {
//         return <div className="p-8">Loading dashboard...</div>;
//     }

//     const renderContent = () => {
//         // --- THIS SWITCH STATEMENT IS NOW FIXED ---
//         switch (statusData?.status) {
//             case 'HAS_APPLICATIONS': // Added this case to handle the old status
//             case 'HAS_DRAFT_APPLICATION':
//             case 'HAS_SUBMITTED_APPLICATIONS':
//                 return <ApplicationList />;
//             case 'PREQUALIFIED':
//                 return <PrequalifiedPrompt prequalAmount={statusData.prequal_amount} />;
//             case 'NEW_USER':
//             default:
//                 return <StartApplicationPrompt />;
//         }
//     };

//     return (
//         <div className="p-8 bg-gray-50 min-h-screen">
//             <div className="max-w-4xl mx-auto">
//                 {renderContent()}
//             </div>
//         </div>
//     );
// }



import React, { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ReactGA from 'react-ga4';
import { motion, AnimatePresence } from 'framer-motion';

// --- Reusable Animation Variants ---
const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            when: "beforeChildren",
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

// --- Reusable Components for the Dashboard ---

const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-48">
        <motion.div
            style={{
                width: 40,
                height: 40,
                border: '4px solid #e5e7eb', // gray-200
                borderTop: '4px solid #4f46e5', // brand-blue
                borderRadius: '50%',
            }}
            animate={{ rotate: 360 }}
            transition={{
                loop: Infinity,
                ease: "linear",
                duration: 1
            }}
        />
    </div>
);

const StatusBadge = ({ status }) => {
    const colors = {
        DRAFT: 'bg-gray-100 text-gray-600',
        SUBMITTED: 'bg-blue-100 text-brand-blue',
        UNDER_REVIEW: 'bg-yellow-100 text-yellow-600',
        APPROVED: 'bg-green-100 text-brand-green',
        REJECTED: 'bg-red-100 text-red-600',
    };
    return (
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${colors[status] || 'bg-gray-100'}`}>
            {status.replace(/_/g, ' ')}
        </span>
    );
};

// --- ApplicationList Component ---
const ApplicationList = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const { data: applications, isLoading, isError } = useQuery('applications', async () => {
        const { data } = await axios.get('/api/applications/');
        return data;
    });

    const { mutate: deleteApplication } = useMutation(
        (appId) => axios.delete(`/api/application/${appId}/delete/`),
        {
            onSuccess: () => {
                queryClient.invalidateQueries('applications');
                queryClient.invalidateQueries('applicationStatus');
            }
        }
    );

    const { mutate: createApplication, isLoading: isCreating } = useMutation(
        () => axios.post('/api/application/create/'),
        {
            onSuccess: () => {
                queryClient.invalidateQueries('applications');
                queryClient.invalidateQueries('applicationStatus');
                navigate('/loan/step-1');
            },
            onError: (error) => {
                alert(error.response?.data?.error || "Could not start a new application.");
            }
        }
    );

    if (isLoading) return <LoadingSpinner />;
    if (isError) return <div>An error occurred fetching your applications.</div>;

    const hasDraft = applications.some(app => app.status === 'DRAFT');

    return (
         <>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-3xl font-bold text-neutral-dark">Your Loan Applications</h2>
                {!hasDraft && (
                    <motion.button
                        onClick={() => createApplication()}
                        disabled={isCreating}
                        className="bg-brand-blue text-white font-bold py-2 px-4 rounded-md hover:bg-brand-blue-dark disabled:bg-gray-400"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isCreating ? 'Creating...' : 'Start New Application'}
                    </motion.button>
                )}
            </div>
            {hasDraft && <p className="text-sm text-yellow-700 bg-yellow-100 p-2 rounded-md mb-4">You can only have one draft at a time. Please submit or delete your current draft to start a new one.</p>}
            
           <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-3 font-semibold text-gray-600">ID</th>
                            <th className="p-3 font-semibold text-gray-600">Business Name</th>
                            <th className="p-3 font-semibold text-gray-600">Amount</th>
                            <th className="p-3 font-semibold text-gray-600">Status</th>
                            <th className="p-3 font-semibold text-gray-600">Date</th>
                            <th className="p-3 font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <AnimatePresence>
                        {applications.map((app, index) => (
                            <motion.tr 
                                key={app.id} 
                                className="border-b last:border-b-0"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -50, transition: { duration: 0.3 } }}
                                transition={{ delay: index * 0.05 }}
                                whileHover={{ backgroundColor: '#f9fafb' /* bg-gray-50 */}}
                            >
                                <td className="p-2">{app.id}</td>
                                <td className="p-2">{app.business_name}</td>
                                <td className="p-2">${new Intl.NumberFormat().format(app.loan_amount)}</td>
                                <td className="p-3"><motion.div initial={{scale: 0.5, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{delay: index * 0.05 + 0.2}}><StatusBadge status={app.status} /></motion.div></td>
                                <td className="p-2">{new Date(app.created_at).toLocaleDateString()}</td>
                                <td className="p-2 space-x-4">
                                    {app.status === 'DRAFT' ? (
                                        <Link to="/loan/step-1" className="font-semibold text-green-600 hover:underline">
                                            Continue
                                        </Link>
                                    ) : (
                                        <Link to={`/application/${app.id}`} className="font-semibold text-brand-blue hover:underline">
                                            View
                                        </Link>
                                    )}
                                    <button 
                                        onClick={() => window.confirm('Are you sure you want to delete this application? This action cannot be undone.') && deleteApplication(app.id)}
                                        className="font-semibold text-red-600 hover:underline"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </motion.tr>
                        ))}
                    </AnimatePresence>
                </table>
            </div>
        </>
    );
};

// --- Other Components ---
const PrequalifiedPrompt = ({ prequalAmount }) => {
    const { user } = useAuth();
    const userName = user?.name || 'there';

    return (
        <motion.div 
            className="text-center"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
        >
            <motion.h2 variants={itemVariants} className="text-3xl font-bold mb-4">Welcome back, {userName}!</motion.h2>
            <div className="bg-white p-8 rounded-lg shadow-md">
                <motion.p variants={itemVariants} className="text-lg text-gray-800 mb-2">
                    Congratulations! You are pre-qualified for up to
                </motion.p>
                <motion.p variants={itemVariants} className="text-4xl font-bold text-purple-600 mb-6">
                    ${new Intl.NumberFormat().format(prequalAmount)}
                </motion.p>
                <motion.div variants={itemVariants}>
                    <Link
                        to="/loan/step-1"
                        className="inline-block bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700 transition-transform duration-200 transform hover:scale-105"
                    >
                        Start Full Application
                    </Link>
                </motion.div>
            </div>
        </motion.div>
    );
};

const StartApplicationPrompt = () => { 
    return (
        <motion.div 
            className="text-center"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
        >
            <motion.h2 variants={itemVariants} className="text-3xl font-bold mb-4">Welcome!</motion.h2>
            <div className="bg-white p-8 rounded-lg shadow-md">
                <motion.p variants={itemVariants} className="text-gray-700 mb-6">You have no submitted applications. Get started by seeing if you pre-qualify.</motion.p>
                <motion.div variants={itemVariants}>
                     <Link
                        to="/prequalification"
                        className="inline-block bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700 transition-transform duration-200 transform hover:scale-105"
                    >
                        Start Prequalification
                    </Link>
                </motion.div>
            </div>
        </motion.div>
    );
};

// --- Main DashboardPage Component ---
export default function DashboardPage() {
    const { data: statusData, isLoading } = useQuery('applicationStatus', async () => {
        const { data } = await axios.get('/api/application-status/');
        return data;
    });

    useEffect(() => {
        if (statusData) {
            ReactGA.event({
                category: 'User Engagement',
                action: 'view_dashboard',
                label: statusData.status,
            });
        }
    }, [statusData]);

    const renderContent = () => {
        switch (statusData?.status) {
            case 'HAS_APPLICATIONS':
            case 'HAS_DRAFT_APPLICATION':
            case 'HAS_SUBMITTED_APPLICATIONS':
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
            <div className="max-w-6xl mx-auto">
                <AnimatePresence mode="wait">
                    {isLoading ? (
                        <motion.div key="loader">
                            <LoadingSpinner />
                        </motion.div>
                    ) : (
                        <motion.div
                            key={statusData?.status || 'new_user'}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4 }}
                        >
                            {renderContent()}
                        </motion.div>
                    )}
                </AnimatePresence>
                <CompanyPromoSection />
            </div>
        </div>
    );
}

const CompanyPromoSection = () => {
  return (
    // This div will animate when it enters the user's viewport
    <motion.div
      className="mt-16 bg-white p-8 rounded-lg shadow-lg text-center"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }} // Triggers animation once when 30% of it is visible
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <h3 className="text-2xl font-bold text-neutral-dark mb-3">
        🚀 Unlock Your Business's Full Potential
      </h3>
      <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
        Explore our suite of business tools, from financial planning to marketing analytics, designed to help you grow faster. We're more than just loans; we're your partner in success.
      </p>
      <motion.a
        href="/products" // Link to your products or services page
        className="inline-block bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Learn More
      </motion.a>
    </motion.div>
  );
};