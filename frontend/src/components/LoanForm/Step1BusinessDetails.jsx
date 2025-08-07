import React, { useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { useLoanForm } from "../../context/LoanFormContext";
import { useAutosave } from "../../hooks/useAutosave";
import SavingToast from "../SavingToast";
import ProgressStepper from "./ProgressStepper";
import StepNavigation from "./StepNavigation";
import ReactGA from "react-ga4";
import useTimeOnPageTracker from "../../hooks/useTimeOnPageTracker";
import { step1Schema } from "../../validations/step1Validations";
import { IMaskInput } from "react-imask";

const MaskedInputField = ({
  label,
  name,
  control,
  error,
  placeholder,
  ...rest
}) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <IMaskInput
          {...rest}
          value={String(field.value || "")}
          unmask={true}
          onAccept={(value, maskRef) => field.onChange(maskRef.unmaskedValue)} // Use unmaskedValue for clean data
          placeholder={placeholder}
          className="w-full border px-3 py-2 rounded border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
        />
      )}
    />
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);

const FundingPurposeBox = ({ name, value, control, label }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const isSelected = field.value?.includes(value);
        const toggleSelection = () => {
          const currentValues = field.value || [];
          const newValues = isSelected
            ? currentValues.filter((item) => item !== value)
            : [...currentValues, value];
          field.onChange(newValues);
        };
        return (
          <button
            type="button"
            onClick={toggleSelection}
            className={`p-4 border rounded-lg text-center transition-all duration-200 ${
              isSelected
                ? "bg-purple-100 border-purple-500 ring-2 ring-purple-300"
                : "bg-white border-gray-300 hover:border-gray-500"
            }`}
          >
            <span className="font-medium">{label}</span>
          </button>
        );
      }}
    />
  );
};

export default function Step1BusinessDetails() {
  const navigate = useNavigate();
  const { applicationData, saveStatus } = useLoanForm();
  const gaBeginEventSent = useRef(false);

  const fundingInfoData = applicationData.funding_info;
  console.log("Funding Info Data:", fundingInfoData);

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(step1Schema),
    defaultValues: fundingInfoData || {},
    mode: "onChange",
  });

  useTimeOnPageTracker("Step 1 - Funding Info");

  const { flush } = useAutosave(watch, "funding_info");

  useEffect(() => {
    if (
      !gaBeginEventSent.current &&
      !applicationData.funding_info?.business_name
    ) {
      ReactGA.event({
        category: "Main Application Funnel",
        action: "begin_application",
      });
      gaBeginEventSent.current = true;
    }
  }, [applicationData.funding_info?.business_name]);

  const onSubmit = () => {
    ReactGA.event({
      category: "Main Application Funnel",
      action: "complete_application_step",
      label: "Step 1 - Funding Info",
    });
    flush();
    navigate("/loan/step-2");
  };

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={1} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-2">Funding Information</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block font-medium mb-2">
                How do you plan on using the funds?{" "}
                <span className="text-sm text-gray-500">
                  (Select all that apply)
                </span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <FundingPurposeBox
                  name="funding_purpose"
                  value="Working Capital"
                  label="Working Capital"
                  control={control}
                />
                <FundingPurposeBox
                  name="funding_purpose"
                  value="Buy a Business"
                  label="Buy a Business"
                  control={control}
                />
                <FundingPurposeBox
                  name="funding_purpose"
                  value="Buy Equipment"
                  label="Buy Equipment"
                  control={control}
                />
                <FundingPurposeBox
                  name="funding_purpose"
                  value="Cover Payroll"
                  label="Cover Payroll"
                  control={control}
                />
                <FundingPurposeBox
                  name="funding_purpose"
                  value="Other"
                  label="Other"
                  control={control}
                />
              </div>
              {errors.funding_purpose && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.funding_purpose.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <MaskedInputField
                label="How much money do you need?"
                name="loan_amount"
                control={control}
                error={errors.loan_amount}
                mask={Number}
                scale={2}
                thousandsSeparator=","
                padFractionalZeros={false}
                radix="."
                placeholder="$50,000.00"
              />
              <SelectField
                label="What is your role at this business?"
                name="business_role"
                register={register}
                error={errors.business_role}
                options={["Owner", "Advisor", "Employee"]}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                label="Business Name"
                name="business_name"
                register={register}
                error={errors.business_name}
              />
              <InputField
                label="Alternate Name or DBA (Optional)"
                name="alternate_name"
                register={register}
                error={errors.alternate_name}
              />
            </div>

            <div>
              <InputField
                label="Business Address"
                name="business_address"
                register={register}
                error={errors.business_address}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <InputField
                label="City"
                name="city"
                register={register}
                error={errors.city}
              />
              <InputField
                label="State"
                name="state"
                register={register}
                error={errors.state}
              />
              <InputField
                label="Zip Code"
                name="zip_code"
                register={register}
                error={errors.zip_code}
              />
            </div>

            <MaskedInputField
              label="Business Phone Number"
              name="business_phone_number"
              control={control}
              error={errors.business_phone_number}
              mask="(000) 000-0000"
              placeholder="(123) 456-7890"
            />

            <div className="flex items-center">
              <input
                type="checkbox"
                {...register("is_franchise")}
                id="is_franchise"
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label
                htmlFor="is_franchise"
                className="ml-2 block text-sm text-gray-900"
              >
                My business is part of a franchise
              </label>
            </div>
            <StepNavigation backPath="/dashboard" nextDisabled={!isValid} />
          </form>
        </div>

        {/* Sidebar */}
        <div className="p-6 bg-purple-50 rounded-lg h-fit">
          <h3 className="text-lg font-bold text-purple-800">Step 1</h3>
          <h4 className="text-xl font-bold mt-1">Let's Get Started!</h4>
          <p className="mt-2 text-gray-600">
            We need to collect some information about your business to determine
            financing options for you.
          </p>
          <hr className="my-6" />
          <h4 className="font-semibold">Questions?</h4>
          <p className="mt-1 text-gray-600">Use the chat bot for assistance.</p>
        </div>
      </div>
      <SavingToast
        status={
          { loading: "saving", success: "saved", error: "error", idle: "idle" }[
            saveStatus
          ]
        }
      />
    </div>
  );
}

// Helper components
const InputField = ({
  label,
  name,
  type = "text",
  register,
  error,
  placeholder,
}) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <input
      type={type}
      {...register(name)}
      placeholder={placeholder}
      className="w-full border px-3 py-2 rounded border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
    />
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);

const SelectField = ({ label, name, register, error, options }) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <select
      {...register(name)}
      className="w-full border px-3 py-2 rounded border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
    >
      <option value="">Select...</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);
