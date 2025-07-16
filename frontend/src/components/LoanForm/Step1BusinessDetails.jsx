import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import { useLoanForm } from '../../context/LoanFormContext';
import { useAutosave } from '../../hooks/useAutosave';
import ProgressStepper from './ProgressStepper';
import SavingToast from '../SavingToast';

// 1. Define the validation schema for this step with Yup
const step1Schema = yup.object({
  businessName: yup.string().required('Business legal name is required'),
  structure: yup.string().required('Please select a business structure'),
  ein: yup.string().matches(/^\d{2}-\d{7}$/, 'EIN must be in XX-XXXXXXX format').required('EIN is required'),
  startDate: yup.date().typeError('A valid date is required').required('Inception date is required').max(new Date(), 'Date cannot be in the future'),
  employees: yup.number().typeError('Must be a number').positive('Must be a positive number').integer().min(1, 'Must have at least one employee').required('Number of employees is required'),
});

export default function Step1BusinessDetails() {
  const navigate = useNavigate();
  
  // 2. Get the form's data and save status from our central context
  const { draft, saveStatus } = useLoanForm();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(step1Schema),
    // 3. Populate the form with data from the central 'draft' object
    defaultValues: draft,
    mode: 'onChange', // Validate on each change for immediate user feedback
  });

  // 4. The autosave hook now works seamlessly in the background
  useAutosave(watch);

  const onSubmit = (data) => {
    // Autosave has already handled saving the data.
    // The button's only job now is to navigate to the next step.
    navigate('/loan/step-2');
  };

  // 5. Map the status from React Query ('loading', 'success', 'error') 
  // to the status our Toast component expects ('saving', 'saved', 'error')
  const toastStatus = {
    loading: 'saving',
    success: 'saved',
    error: 'error',
    idle: 'idle',
  }[saveStatus];

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={1} />
      <h2 className="text-2xl font-bold mb-6">Step 1: Business Details</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Business Legal Name</label>
          <input {...register('businessName')} className="w-full border px-3 py-2 rounded" placeholder="Acme Inc" />
          {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Business Structure</label>
          <select {...register('structure')} className="w-full border px-3 py-2 rounded">
            <option value="">Select...</option>
            <option value="LLC">LLC</option>
            <option value="S-Corp">S-Corp</option>
            <option value="C-Corp">C-Corp</option>
            <option value="Partnership">Partnership</option>
            <option value="Sole Proprietor">Sole Proprietor</option>
          </select>
          {errors.structure && <p className="text-red-500 text-sm mt-1">{errors.structure.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">EIN</label>
          <input {...register('ein')} className="w-full border px-3 py-2 rounded" placeholder="12-3456789" />
          {errors.ein && <p className="text-red-500 text-sm mt-1">{errors.ein.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Business Inception Date</label>
          <input {...register('startDate')} type="date" className="w-full border px-3 py-2 rounded" />
          {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Number of Employees</label>
          <input {...register('employees')} type="number" min="1" className="w-full border px-3 py-2 rounded" />
          {errors.employees && <p className="text-red-500 text-sm mt-1">{errors.employees.message}</p>}
        </div>

        <button 
          type="submit" 
          disabled={!isValid} 
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Save & Continue
        </button>
      </form>
      
      <SavingToast status={toastStatus} />
    </div>
  );
}