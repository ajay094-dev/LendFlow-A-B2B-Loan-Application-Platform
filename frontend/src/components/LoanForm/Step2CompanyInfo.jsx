import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { useLoanForm } from "../../context/LoanFormContext";
import { useAutosave } from "../../hooks/useAutosave";
import SavingToast from "../SavingToast";
import ProgressStepper from "./ProgressStepper";
import StepNavigation from "./StepNavigation";
import ReactGA from "react-ga4";
import useTimeOnPageTracker from "../../hooks/useTimeOnPageTracker";
import { IMaskInput } from "react-imask";
import { step2Schema as schema } from "../../validations/step2Validations";

const MaskedInputField = ({
  label,
  name,
  control,
  error,
  mask,
  placeholder,
}) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <IMaskInput
          mask={mask}
          value={String(field.value || "")}
          unmask={true}
          onAccept={(value) => field.onChange(value)}
          placeholder={placeholder}
          className="w-full max-w-xs border px-3 py-2 rounded border-gray-300"
        />
      )}
    />
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);

const StructureBox = ({ control, name, value, label }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <button
          type="button"
          onClick={() => field.onChange(value)}
          className={`p-4 border rounded-lg text-center transition-all duration-200 flex flex-col items-center justify-center h-28 ${
            field.value === value
              ? "bg-purple-100 border-purple-500 ring-2 ring-purple-300"
              : "bg-white border-gray-300 hover:border-gray-500"
          }`}
        >
          {/* You can add icons here */}
          <span className="font-medium">{label}</span>
        </button>
      )}
    />
  );
};

export default function Step2CompanyInfo() {
  const navigate = useNavigate();
  const { applicationData, saveStatus } = useLoanForm();
  const companyInfoData = applicationData.company_info;
  // console.log("Company Info Data:", companyInfoData);

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: companyInfoData || {},
    mode: "onChange",
  });
  useTimeOnPageTracker("Step 2 - Company Info");

  const { flush } = useAutosave(watch, "company_info");

  const taxIdType = watch("tax_id_type");

  const onSubmit = () => {
    ReactGA.event({
      category: "Main Application Funnel",
      action: "complete_application_step",
      label: "Step 2 - Company Info", // A descriptive label for the step
    });
    // Navigate to the next step (which would be Ownership Info)
    flush(); // Ensure autosave is triggered before navigation
    navigate("/loan/step-3");
  };

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={2} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Form Content */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-2">Company Information</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block font-medium mb-2">Legal Structure</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="LLC"
                  label="LLC"
                />
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="Sole Proprietorship"
                  label="Sole Proprietorship"
                />
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="Corporation"
                  label="Corporation"
                />
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="Non-Profit"
                  label="Non-Profit"
                />
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="Partnership"
                  label="Partnership"
                />
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="Limited Partnership"
                  label="Limited Partnership"
                />
                <StructureBox
                  control={control}
                  name="legal_structure"
                  value="I don't know"
                  label="I don't know"
                />
              </div>
              {errors.legal_structure && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.legal_structure.message}
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium mb-2">
                Tax Identification Number
              </label>
              <div className="space-y-3">
                <div>
                  <RadioInput
                    register={register}
                    name="tax_id_type"
                    value="EIN"
                    label="EIN"
                  />
                  {taxIdType === "EIN" && (
                    <div className="pl-6 pt-2">
                      <MaskedInputField
                        name="tax_id_number"
                        control={control}
                        error={errors.tax_id_number}
                        mask="00-0000000"
                        placeholder="XX-XXXXXXX"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <RadioInput
                    register={register}
                    name="tax_id_type"
                    value="ITIN_SSN"
                    label="ITIN or SSN"
                  />
                  {taxIdType === "ITIN_SSN" && (
                    <div className="pl-6 pt-2">
                      <MaskedInputField
                        name="tax_id_number"
                        control={control}
                        error={errors.tax_id_number}
                        mask="000-00-0000"
                        placeholder="XXX-XX-XXXX"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <RadioInput
                    register={register}
                    name="tax_id_type"
                    value="NOT_AVAILABLE"
                    label="I don't have my Tax ID handy"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SelectField
                label="Industry"
                name="industry"
                register={register}
                error={errors.industry}
                options={[
                  "Retail",
                  "Transportation",
                  "Building & Construction",
                ]}
              />
              <SelectField
                label="Sub-Industry"
                name="sub_industry"
                register={register}
                error={errors.sub_industry}
                options={["Sub-Option A", "Sub-Option B"]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                label="Date Business Started"
                name="date_business_started"
                register={register}
                error={errors.date_business_started}
                type="date"
              />
              <SelectField
                label="State of Incorporation"
                name="state_of_incorporation"
                register={register}
                error={errors.state_of_incorporation}
                options={["California", "New York", "Texas"]}
              />
            </div>

            <StepNavigation backPath="/loan/step-1" nextDisabled={!isValid} />
          </form>
        </div>

        {/* Sidebar */}
        <div className="p-6 bg-purple-50 rounded-lg h-fit">
          <h3 className="text-lg font-bold text-purple-800">Step 2</h3>
          <h4 className="text-xl font-bold mt-1">Company Details</h4>
          <p className="mt-2 text-gray-600">
            Providing accurate information about your business will help speed
            up the application review process.
          </p>
          <hr className="my-6" />
          <h4 className="font-semibold">Questions?</h4>
          <p className="mt-1 text-gray-600">Use the chat bot for assistance.</p>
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

// Helper components
const RadioInput = ({ register, name, value, label, disabled }) => (
    <div className="flex items-center">
        <input {...register(name)} type="radio" value={value} id={`${name}-${value}`} disabled={disabled} className="h-4 w-4 border-gray-300" />
        <label htmlFor={`${name}-${value}`} className={`ml-3 block text-sm font-medium ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>{label}</label>
    </div>
);

const InputField = ({ label, name, type = "text", register, error, placeholder }) => (
    <div>
        <label className="block font-medium mb-1">{label}</label>
        <input type={type} {...register(name)} placeholder={placeholder} className="w-full border px-3 py-2 rounded border-gray-300" />
        {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
    </div>
);

const SelectField = ({ label, name, register, error, options }) => (
    <div>
        <label className="block font-medium mb-1">{label}</label>
        <select {...register(name)} className="w-full border px-3 py-2 rounded border-gray-300">
            <option value="">Select...</option>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
    </div>
);