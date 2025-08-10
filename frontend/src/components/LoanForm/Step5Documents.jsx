import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form'; 
import { useLoanForm } from '../../context/LoanFormContext';
import { useAutosave } from '../../hooks/useAutosave'; 
import ProgressStepper from './ProgressStepper';
import SavingToast from '../SavingToast';
import { useMutation } from 'react-query'; 
import axios from 'axios'; 
import ReactGA from 'react-ga4';
import useTimeOnPageTracker from '../../hooks/useTimeOnPageTracker';

// Component for the file upload UI
const FileUploader = ({ setValue, fieldName, label, description, fileReference }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [fileName, setFileName] = useState('');

    const handleFileSelect = (file) => {
        if (!file) return;
        setIsProcessing(true);
        setFileName(file.name);

        // --- CONVERT FILE TO BASE64 ---
        const reader = new FileReader();
        reader.readAsDataURL(file); // Reads the file and converts it to a Data URL (which includes the Base64 string)
        
        reader.onload = () => {
            console.log("File converted to Base64.");
            const base64String = reader.result;
            // Update the form state with the Base64 string
            setValue(fieldName, base64String, { shouldDirty: true });
            setIsProcessing(false);
        };
        
        reader.onerror = (error) => {
            console.error("Error converting file to Base64:", error);
            setIsProcessing(false);
            alert("Could not process the selected file.");
        };
        // -----------------------------
    };

    return (
        <div className="p-4 border-2 border-dashed rounded-lg text-center">
            <h3 className="font-semibold">{label}</h3>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
            <div className="mt-4">
                {isProcessing ? <p className="text-purple-600">Processing file...</p> : 
                 fileReference ? <div className="text-purple-600 font-semibold">✔️ {fileName || 'File'} Uploaded</div> : 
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
            <div className="p-6 border rounded-lg text-center bg-purple-50 border-purple-200">
                <div className="text-lg font-semibold text-purple-700">✔️ Bank Account Connected</div>
            </div>
        );
    }
    
    return (
        <div className="p-6 border rounded-lg text-center">
             <h3 className="font-semibold text-lg">Connect Your Bank Instantly</h3>
             <button onClick={handleConnect} disabled={status === 'connecting'} className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-purple-700 disabled:bg-gray-400">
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

    useTimeOnPageTracker('Step 5 - Documents');

    // Enable autosave for this step's data
    const { flush } = useAutosave(watch, 'document_info');

    // Watch the values to enable/disable the final button
    const formValues = watch();

      const { mutate: submitApplication } = useMutation(
        () => axios.post("/api/application/submit/"),
        {
          onSuccess: (response) => {
            const { final_status, credit_report } = response.data;

            if (final_status === "APPROVED" || final_status === "SUBMITTED") {
              navigate("/loan/submitted");
            } else if (final_status === "REJECTED") {
              const reason = `Credit score of ${credit_report.credit_score} did not meet the minimum requirement.`;
              navigate("/loan/rejected", { state: { reason } });
            } else {
              navigate("/loan/submitted");
            }
          },
          onError: (error) => {
            console.error("Final submission failed:", error);
            alert(
              error.response?.data?.error ||
                "There was an error submitting your application."
            );
          },
        }
      );

    // This function now triggers the API call
    const handleFinalSubmit = () => {
        ReactGA.event({
            category: 'Main Application Funnel',
            action: 'complete_application_step',
            label: 'Step 5 - Documents', // A descriptive label for the step
        });
        flush(); // Ensure autosave is triggered before final submission
        submitApplication();
    };

    const canFinish = formValues.bank_statements_b64 || formValues.bank_connection_ref;

    return (
      <div className="max-w-5xl mx-auto mt-8 px-4">
        <ProgressStepper currentStep={5} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-4">
              Provide Your Financial History
            </h2>
            <p className="text-gray-600 mb-6">
              You can connect your bank for instant verification or upload your
              statements manually.
            </p>

            <div className="space-y-6">
              <BankConnection
                setValue={setValue}
                fieldName="bank_connection_ref"
                connectionReference={formValues.bank_connection_ref}
              />

              <div className="relative text-center">
                <hr className="border-gray-300" />
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 text-gray-500 font-medium">
                  OR
                </span>
              </div>

              <FileUploader
                setValue={setValue}
                label="Manually Upload 6 Months Business Bank Statements"
                fieldName="bank_statements_b64"
                description="Upload the most recent PDF bank statements."
                fileReference={formValues.bank_statements_b64}
              />
            </div>

            <div className="flex justify-between items-center pt-8 mt-8 border-t">
              <button
                type="button"
                onClick={() => navigate("/loan/step-4")}
                className="font-semibold text-gray-700 hover:text-gray-900"
              >
                Back
              </button>
              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="font-semibold text-gray-700 hover:text-gray-900"
                >
                  Save & Exit
                </button>
                <button
                  onClick={handleFinalSubmit}
                  disabled={!canFinish}
                  className="bg-purple-600 text-white px-8 py-3 rounded-lg font-bold disabled:bg-gray-400"
                >
                  Finish Application
                </button>
              </div>
            </div>
          </div>
          <div className="p-6 bg-purple-50 rounded-lg h-fit">
            <h3 className="text-lg font-bold text-purple-800">Step 5</h3>
            <h4 className="text-xl font-bold mt-1">Financial History</h4>
            <p className="mt-2 text-gray-600">
              Connecting your bank or uploading statements allows us to verify
              your revenue and finalize your funding options.
            </p>
            <hr className="my-6" />
            <h4 className="font-semibold">Questions?</h4>
            <p className="mt-1 text-gray-600">
              Use the chat bot for assistance.
            </p>
          </div>
        </div>
        <SavingToast
          status={
            {
              loading: "saving",
              success: "saved",
              error: "error",
              idle: "idle",
            }[saveStatus]
          }
        />
      </div>
    );
}