import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoanForm } from '../../context/LoanFormContext';
import ProgressStepper from './ProgressStepper';
import SavingToast from '../SavingToast';

// --- This would be a new, reusable component ---
// --- src/components/FileUpload.jsx ---
const FileUpload = ({ label, fieldName, uploadedFileId }) => {
    const { dispatch } = useLoanForm();
    // In a real app, this mutation would upload the file and return an ID
    // const { mutate: uploadFile, isLoading } = useMutation(fileService.upload);
    
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // 1. Immediately upload the file
        // uploadFile(file, {
        //   onSuccess: (data) => {
        //     // 2. On success, save the *file ID* to our central form state
        //     dispatch({ type: 'UPDATE_DRAFT', payload: { [fieldName]: data.fileId } });
        //   }
        // });

        // For demonstration, we'll simulate this
        console.log(`Simulating upload for ${file.name}...`);
        const fakeFileId = `doc_${Date.now()}`;
        setTimeout(() => {
            dispatch({ type: 'UPDATE_DRAFT', payload: { [fieldName]: fakeFileId } });
            console.log(`Saved reference to ${fieldName}: ${fakeFileId}`);
        }, 1000);
    };

    return (
        <div>
            <label className="block font-medium mb-1">{label}</label>
            {uploadedFileId ? (
                <div className="text-green-600">✔️ Document saved (ID: {uploadedFileId})</div>
            ) : (
                <input type="file" onChange={handleFileChange} className="w-full border px-3 py-2 rounded" />
            )}
        </div>
    );
};
// --- End of FileUpload component ---


export default function Step4DocumentUpload() {
  const navigate = useNavigate();
  // We still need the draft to check which files have been uploaded
  const { draft, saveStatus } = useLoanForm();

  // No `useForm` or `useAutosave` needed here because each file handles its own logic.
  
  const handleFinalSubmit = () => {
      console.log("Final application submitted with draft:", draft);
      // Here you would navigate to a confirmation page or dashboard
      // navigate('/loan/confirmation');
  };

  const toastStatus = {
    loading: 'saving',
    success: 'saved',
    error: 'error',
    idle: 'idle',
  }[saveStatus];

  // Check if all required documents are uploaded
  const allDocsUploaded = draft.businessTaxId && draft.bankStatementsId && draft.articlesId && draft.ownerPhotoId;

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={4} />
      <h2 className="text-2xl font-bold mb-6">Step 4: Document Upload</h2>
      <p className="text-gray-600 mb-4">Please upload the following documents. Your progress is saved automatically after each upload.</p>
      
      <div className="space-y-5">
        <FileUpload label="Business Federal Tax Returns (Last 2 Years)" fieldName="businessTaxId" uploadedFileId={draft.businessTaxId} />
        <FileUpload label="Business Bank Statements (Last 3 Months)" fieldName="bankStatementsId" uploadedFileId={draft.bankStatementsId} />
        <FileUpload label="Articles of Incorporation/Organization" fieldName="articlesId" uploadedFileId={draft.articlesId} />
        <FileUpload label="Photo ID for all owners" fieldName="ownerPhotoId" uploadedFileId={draft.ownerPhotoId} />
        
        <button 
          onClick={handleFinalSubmit}
          disabled={!allDocsUploaded}
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Finish & Submit Application
        </button>
      </div>
      
      <SavingToast status={toastStatus} />
    </div>
  );
}