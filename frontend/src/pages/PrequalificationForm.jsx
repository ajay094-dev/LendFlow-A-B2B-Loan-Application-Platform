import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from 'react-query';
import axios from 'axios';
import ReactGA from 'react-ga4';
import { motion, AnimatePresence } from 'framer-motion';


const schema = yup.object({
    loan_amount: yup.number().typeError('Please select a loan amount').required(),
    loan_purpose: yup.string().required('Please select a purpose'),
    loan_term_months: yup.number().typeError('Please select a loan term').required(),
    credit_score_range: yup.string().required('Please select your credit score range'),
    annual_revenue: yup.number().typeError('Please select your annual revenue').required(),
    years_in_business: yup.number().typeError('Please select your time in business').required(),
    first_name: yup.string().required('First name is required'),
    last_name: yup.string().required('Last name is required'),
    email: yup.string().email('Must be a valid email').required('Email is required'),
    phone_number: yup.string().required('Phone number is required'),
});

export const PrequalificationForm = ({ onSwitchToLogin }) => {
    const [step, setStep] = useState(1);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors }, trigger } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const { mutate: submitPrequal, isLoading } = useMutation(
        (data) => axios.post('/api/prequalification/submit/', data),
        {
            onSuccess: (response) => {
                navigate('/prequalification/result', { state: { result: response.data } });
            },
            onError: (error) => {
                console.error("Prequalification submission failed:", error);
                alert("Submission failed. Please check your data and try again.");
            },
        }
    );

    const handleNextStep = async () => {
        // Validate only the fields from the first step before proceeding
        const isValid = await trigger(['loan_amount', 'loan_purpose', 'loan_term_months']);
        if (isValid) {
            ReactGA.event({
                category: "Prequalification Funnel",
                action: "Complete Step 1",
                label: "Loan Details",
            });
            setStep(2);
        }
    };
    
    const onSubmit = (data) => {
        ReactGA.event({
            category: "Prequalification Funnel",
            action: "Submit Form",
            label: "Contact & Business Info",
        });
        submitPrequal(data);
    };

    const formVariants = {
        hidden: { opacity: 0, x: -50 },
        visible: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: 50 },
    };

    return (
        <div className="w-full p-8 space-y-6 bg-slate-300 rounded-lg shadow-2xl">
            

                <div className="relative h-[550px] overflow-hidden">
                <AnimatePresence mode="wait">
                    <motion.form
                        key={step} // This key tells Framer Motion to animate when the step changes
                        variants={formVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{ duration: 0.3 }}
                        onSubmit={handleSubmit(onSubmit)}
                        className="absolute w-full"
                    >
                    {step === 1 && (
                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold text-center text-purple-800">Get Started with a Quick Eligibility Check</h2>
                            <p className="text-lg text-center text-purple-600">Apply Online in Minutes</p>
                            {/* Step 1 Fields */}
                            <SelectField label="How much does your business need?" name="loan_amount" register={register} error={errors.loan_amount} placeholder="Amount" options={[
                                { value: 10000, label: "Under $10,000" },
                                { value: 20000, label: "$10,000 - $20,000" },
                                { value: 50000, label: "$20,000 - $50,000" },
                                { value: 100000, label: "$50,000 - $100,000" },
                                { value: 250000, label: "$100,000 - $250,000" },
                                { value: 500000, label: "$250,000 - $500,000" },
                                // ... add other options
                            ]} />
                            <SelectField label="What do you need funds for?" name="loan_purpose" placeholder="Purpose" register={register} error={errors.loan_purpose} options={[
                                { value: "Buy Equipment", label: "Buy Equipment" },
                                { value: "Working Capital", label: "Working Capital" },
                                { value: "Buy Inventory", label: "Buy Inventory" },
                                { value: "Cover Payroll", label: "Cover Payroll" },
                                { value: "Other", label: "Other" },
                                // ... add other options
                            ]} />
                             <SelectField label="About how long do you need funds?" name="loan_term_months" placeholder="Term" register={register} error={errors.loan_term_months} options={[
                                { value: 3, label: "3 months" },
                                { value: 6, label: "6 months" },
                                { value: 12, label: "12 months" },
                                { value: 24, label: "24 months" },
                                { value: 36, label: "More than 24 months" },
                                // ... add other options
                            ]} />
                            
                            <button type="button" onClick={handleNextStep} className="w-full px-4 py-4 mt-4 font-bold text-white bg-purple-600 rounded hover:bg-purple-700">
                                Next Step...
                            </button>
                            <p className="text-center text-sm text-gray-700 mt-4">
                                    Already have an account?{' '}
                                    {/* 2. Change Link to a button that calls the prop */}
                                    <button type="button" onClick={onSwitchToLogin} className="font-semibold text-purple-800 hover:underline">
                                        Log In
                                    </button>
                                </p>
                        </div>
                    )}

                    {step === 2 && (
                         <div className="space-y-4">
                            <p className="text-lg text-center text-purple-800">This won’t affect your credit score</p>
                            {/* Step 2 Fields */}
                            <SelectField label="What is your Credit Score?" name="credit_score_range" placeholder="Credit Score" register={register} error={errors.credit_score_range} options={[
                                { value: "Above 750", label: "Above 750" },
                                { value: "720-750", label: "720-750" },
                                { value: "680-720", label: "680-720" },
                                { value: "640-680", label: "640-680" },
                                { value: "Below 640", label: "Below 640" },
                                
                                // ... add other options
                            ]} />
                            <SelectField label="How much business are you doing?" name="annual_revenue" placeholder="Annual Revenue" register={register} error={errors.annual_revenue} options={[
                                { value: 100000, label: "Under $100,000" },
                                { value: 250000, label: "$100,000 - $250,000" },
                                { value: 500000, label: "$250,000 - $500,000" },
                                { value: 1000000, label: "$500,000 - $1,000,000" },
                                { value: 2500000, label: "$1,000,000 - $2,500,000" },
                                { value: 5000000, label: "Over $2,500,000" },
                                // ... add other options
                            ]} />
                             <SelectField label="How long have you been in business?" name="years_in_business" placeholder="Years in Business" register={register} error={errors.years_in_business} options={[
                                { value: 1, label: "Less than 1 year" },
                                { value: 2, label: "1-2 years" },
                                { value: 3, label: "2-3 years" },
                                { value: 5, label: "3-5 years" },
                                { value: 10, label: "5-10 years" },
                                { value: 20, label: "Over 10 years" },
                                // ... add other options
                            ]} />
                            
                            <hr className="my-6"/>
                            <h3 className="text-xl font-semibold">Contact Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InputField label="First Name" name="first_name" register={register} error={errors.first_name} />
                                <InputField label="Last Name" name="last_name" register={register} error={errors.last_name} />
                                <InputField label="Email" name="email" type="email" register={register} error={errors.email} />
                                <InputField label="Phone Number" name="phone_number" type="tel" register={register} error={errors.phone_number} />
                            </div>

                            <div className="flex items-center justify-between mt-6">
                                <button type="button" onClick={() => setStep(1)} className="px-4 py-2 font-bold text-gray-700 bg-gray-200 rounded hover:bg-gray-300">
                                    Back
                                </button>
                                <button type="submit" disabled={isLoading} className="px-4 py-2 font-bold text-white bg-purple-600 rounded hover:bg-purple-700 disabled:bg-gray-400">
                                    {isLoading ? 'Checking...' : 'See if I Prequalify'}
                                </button>
                            </div>
                        </div>
                    )}
               </motion.form>
                </AnimatePresence>
            </div>
            
        </div>
    );
};

// Helper components to keep the main form clean
export const InputField = ({ label, name, type = "text", register, error }) => (
    <div>
        <label className="block font-medium">{label}</label>
        <input type={type} {...register(name)} className="w-full px-3 py-2 border rounded" />
        {error && <p className="text-red-500 text-sm">{error.message}</p>}
    </div>
);

const SelectField = ({ label, name, register, error, placeholder, options }) => (
    <div>
        <label className="block font-medium">{label}</label>
        <select {...register(name)} className="w-full px-3 py-2 border rounded">
            <option value="">{placeholder}</option>
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        {error && <p className="text-red-500 text-sm">{error.message}</p>}
    </div>
);

export default PrequalificationForm;