import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import { useLoanForm } from '../../context/LoanFormContext';
import { useAutosave } from '../../hooks/useAutosave';
import ProgressStepper from './ProgressStepper';
import SavingToast from '../SavingToast';

// Schema for owner information validation
const step2Schema = yup.object({
  fullName: yup.string().required('Owner\'s full legal name is required'),
  title: yup.string().required('Please select a title or role'),
  percentage: yup.number().typeError('Must be a number').min(1, 'Ownership must be at least 1%').max(100, 'Ownership cannot exceed 100%').required('Ownership percentage is required'),
  ssn: yup.string().matches(/^\d{3}-\d{2}-\d{4}$/, 'SSN must be in XXX-XX-XXXX format').required('SSN is required'),
  dob: yup.date().typeError('A valid date is required').required('Date of birth is required'),
  address: yup.string().required('Home address is required'),
});

export default function Step2OwnershipInfo() {
  const navigate = useNavigate();
  const { draft, saveStatus } = useLoanForm();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(step2Schema),
    defaultValues: draft,
    mode: 'onChange',
  });

  useAutosave(watch);

  const onSubmit = () => {
    navigate('/loan/step-3');
  };

  const toastStatus = {
    loading: 'saving',
    success: 'saved',
    error: 'error',
    idle: 'idle',
  }[saveStatus];

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={2} />
      <h2 className="text-2xl font-bold mb-6">Step 2: Ownership Information</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Full Legal Name</label>
          <input {...register('fullName')} className="w-full border px-3 py-2 rounded" placeholder="John Doe" />
          {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Title/Role in Business</label>
          <select {...register('title')} className="w-full border px-3 py-2 rounded">
            <option value="">Select...</option>
            <option value="CEO">CEO</option>
            <option value="Founder">Founder</option>
            <option value="Partner">Partner</option>
          </select>
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Ownership Percentage (%)</label>
          <input {...register('percentage')} type="number" className="w-full border px-3 py-2 rounded" placeholder="e.g., 51" />
          {errors.percentage && <p className="text-red-500 text-sm mt-1">{errors.percentage.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Social Security Number (SSN)</label>
          <input {...register('ssn')} className="w-full border px-3 py-2 rounded" placeholder="XXX-XX-XXXX" />
          {errors.ssn && <p className="text-red-500 text-sm mt-1">{errors.ssn.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Date of Birth</label>
          <input {...register('dob')} type="date" className="w-full border px-3 py-2 rounded" />
          {errors.dob && <p className="text-red-500 text-sm mt-1">{errors.dob.message}</p>}
        </div>

        <div>
          <label className="block font-medium mb-1">Home Address</label>
          <input {...register('address')} className="w-full border px-3 py-2 rounded" placeholder="123 Main St, Anytown, USA" />
          {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
        </div>
        
        <button type="submit" disabled={!isValid} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
          Save & Continue
        </button>
      </form>
      
      <SavingToast status={toastStatus} />
    </div>
  );
}