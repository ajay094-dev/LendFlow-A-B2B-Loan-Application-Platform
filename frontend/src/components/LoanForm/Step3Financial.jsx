import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import { useLoanForm } from '../../context/LoanFormContext';
import { useAutosave } from '../../hooks/useAutosave';
import ProgressStepper from './ProgressStepper';
import SavingToast from '../SavingToast';

// Schema for financial information validation
const step3Schema = yup.object({
  revenue: yup.number().typeError('Must be a number').positive('Revenue must be positive').required('Annual revenue is required'),
  netProfit: yup.number().typeError('Must be a number').required('Net profit is required'), // Can be negative
  debt: yup.string(), // Optional field
});

export default function Step3Financial() {
  const navigate = useNavigate();
  const { draft, saveStatus } = useLoanForm();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(step3Schema),
    defaultValues: draft,
    mode: 'onChange',
  });

  useAutosave(watch);

  const onSubmit = () => {
    // This is the last step with this pattern
    navigate('/loan/step-4');
  };

  const toastStatus = {
    loading: 'saving',
    success: 'saved',
    error: 'error',
    idle: 'idle',
  }[saveStatus];

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={3} />
      <h2 className="text-2xl font-bold mb-6">Step 3: Financial Information</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Most Recent Fiscal Year-End Revenue</label>
          <input {...register('revenue')} type="number" className="w-full border px-3 py-2 rounded" placeholder="e.g., 500000" />
          {errors.revenue && <p className="text-red-500 text-sm mt-1">{errors.revenue.message}</p>}
        </div>
        
        <div>
          <label className="block font-medium mb-1">Most Recent Fiscal Year-End Net Profit</label>
          <input {...register('netProfit')} type="number" className="w-full border px-3 py-2 rounded" placeholder="e.g., 120000" />
          {errors.netProfit && <p className="text-red-500 text-sm mt-1">{errors.netProfit.message}</p>}
        </div>
        
        <div>
          <label className="block font-medium mb-1">Existing Business Debt (Optional)</label>
          <textarea {...register('debt')} rows={3} className="w-full border px-3 py-2 rounded" placeholder="Describe any existing loans, credit lines, etc." />
          {errors.debt && <p className="text-red-500 text-sm mt-1">{errors.debt.message}</p>}
        </div>
        
        <button type="submit" disabled={!isValid} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
          Save & Continue
        </button>
      </form>
      
      <SavingToast status={toastStatus} />
    </div>
  );
}