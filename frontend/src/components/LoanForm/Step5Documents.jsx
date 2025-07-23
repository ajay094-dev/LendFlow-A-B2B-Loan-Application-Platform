import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form'; // Import useForm
import { useLoanForm } from '../../context/LoanFormContext';
import { useAutosave } from '../../hooks/useAutosave'; // Import useAutosave
import ProgressStepper from './ProgressStepper';
import SavingToast from '../SavingToast';

// Component for the file upload UI
const FileUploader = ({ setValue, fieldName, label, description, fileReference }) => {
    const [isUploading, setIsUploading] = useState(false);

    const handleFileSelect = (file) => {
        if (!file) return;
        setIsUploading(true);

        // SIMULATE UPLOAD
        console.log(`Simulating upload for ${file.name}...`);
        setTimeout(() => {
            const fakeFileId = `doc_ref_${Date.now()}`;
            // Use setValue from react-hook-form to update the form state
            setValue(fieldName, fakeFileId, { shouldDirty: true });
            setIsUploading(false);
        }, 2000);
    };

    return (
        <div className="p-4 border-2 border-dashed rounded-lg text-center">
            <h3 className="font-semibold">{label}</h3>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
            <div className="mt-4">
                {isUploading ? <p className="text-blue-600">Uploading...</p> : 
                 fileReference ? <div className="text-green-600 font-semibold">✔️ Uploaded</div> : 
                 <input type="file" onChange={(e) => handleFileSelect(e.target.files[0])} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"/>}
            </div>
        </div>
    );
};

// Component for Bank Connection
const BankConnection = ({ setValue, fieldName, connectionReference }) => {
    const [status, setStatus] = useState('idle'); 

    const handleConnect = () => {
        setStatus('connecting');
        // SIMULATE Third-Party Connection
        console.log("Simulating connection to bank API...");
        setTimeout(() => {
            const fakeConnectionId = `conn_${Date.now()}`;
            setValue(fieldName, fakeConnectionId, { shouldDirty: true });
            setStatus('connected');
        }, 3000); 
    };

    if (connectionReference) {
        return (
            <div className="p-6 border rounded-lg text-center bg-green-50 border-green-200">
                <div className="text-lg font-semibold text-green-700">✔️ Bank Account Connected</div>
            </div>
        );
    }
    
    return (
        <div className="p-6 border rounded-lg text-center">
             <h3 className="font-semibold text-lg">Connect Your Bank Instantly</h3>
             <button onClick={handleConnect} disabled={status === 'connecting'} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400">
                {status === 'connecting' ? 'Connecting...' : 'Connect Securely'}
            </button>
        </div>
    );
};

export default function Step5Documents() {
    const navigate = useNavigate();
    const { applicationData, saveStatus } = useLoanForm();

    // Use react-hook-form to manage this step's state
    const { watch, setValue } = useForm({
        defaultValues: applicationData.document_info || {},
    });

    // Enable autosave for this step's data
    useAutosave(watch, 'document_info');

    // Watch the values to enable/disable the final button
    const formValues = watch();

    const handleFinalSubmit = () => {
        navigate('/loan/submitted');
    };

    const canFinish = formValues.bank_statements_ref || formValues.bank_connection_ref;

    return (
        <div className="max-w-4xl mx-auto mt-8 px-4">
            <ProgressStepper currentStep={5} />
            <h2 className="text-2xl font-bold mb-4">Provide Your Financial History</h2>
            <p className="text-gray-600 mb-6">You can connect your bank for instant verification or upload your statements manually.</p>
            
            <div className="space-y-6">
                <BankConnection 
                    setValue={setValue} 
                    fieldName="bank_connection_ref"
                    connectionReference={formValues.bank_connection_ref} 
                />

                <div className="relative text-center">
                    <hr className="border-gray-300" />
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 text-gray-500 font-medium">OR</span>
                </div>

                <FileUploader
                    setValue={setValue}
                    label="Manually Upload 6 Months Business Bank Statements"
                    fieldName="bank_statements_ref"
                    description="Upload the most recent PDF bank statements."
                    fileReference={formValues.bank_statements_ref}
                />
            </div>

            <div className="flex justify-between items-center pt-8">
                <button type="button" onClick={() => navigate('/loan/step-4')} className="font-medium text-gray-700">Back</button>
                
                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="font-semibold text-gray-700 hover:text-gray-900"
                >
                    Save & Exit
                </button>
                <button 
                    onClick={handleFinalSubmit} 
                    disabled={!canFinish}
                    className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold disabled:bg-gray-400"
                >
                    Finish Application
                </button>
            </div>
            <SavingToast status={{ loading: 'saving', success: 'saved', error: 'error', idle: 'idle' }[saveStatus]} />
        </div>
    );
}