import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { useLoanForm } from "../../context/LoanFormContext";
import { useAutosave } from "../../hooks/useAutosave";
import SavingToast from "../SavingToast";
import ProgressStepper from "./ProgressStepper";
import { Controller } from "react-hook-form";
import StepNavigation from "./StepNavigation";
import ReactGA from "react-ga4";
import useTimeOnPageTracker from "../../hooks/useTimeOnPageTracker";
import { step3Schema as schema } from "../../validations/step3Validations";
import { IMaskInput } from "react-imask";

export default function Step3Financials() {
  const navigate = useNavigate();
  const { applicationData, saveStatus } = useLoanForm();

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: applicationData.financial_info || {},
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "debt_details",
  });
  useTimeOnPageTracker("Step 3 - Financial Info");
  const { flush } = useAutosave(watch, "financial_info");

  const hasOutstandingDebt = watch("has_outstanding_debt");

  const onSubmit = () => {
    ReactGA.event({
      category: "Main Application Funnel",
      action: "complete_application_step",
      label: "Step 3 - Financial Info",
    });
    flush();
    navigate("/loan/step-4");
  };

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={3} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Form Content */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-2">Financial Information</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <MaskedInputField
                label="Revenue (Last 12 Months)"
                name="revenue_last_12_months"
                control={control}
                error={errors.revenue_last_12_months}
                mask={Number}
                scale={2}
                thousandsSeparator=","
                padFractionalZeros={false}
                radix="."
                placeholder="$2,000,000.00"
              />
              <MaskedInputField
                label="Business Expenses (Last 12 Months)"
                name="expenses_last_12_months"
                control={control}
                error={errors.expenses_last_12_months}
                mask={Number}
                scale={2}
                thousandsSeparator=","
                padFractionalZeros={false}
                radix="."
                placeholder="$1,500,000.00"
              />
            </div>

            <RadioGroup
              label="Does your business accept credit cards?"
              name="accepts_credit_cards"
              control={control}
              error={errors.accepts_credit_cards}
              options={[
                { label: "Yes", value: true },
                { label: "No", value: false },
              ]}
            />

            <RadioGroup
              label="Does your business have outstanding debt?"
              name="has_outstanding_debt"
              control={control}
              error={errors.has_outstanding_debt}
              options={[
                { label: "Yes", value: true },
                { label: "No", value: false },
              ]}
            />

            {hasOutstandingDebt && (
              <div className="p-4 border rounded-md space-y-4">
                {fields.map((item, index) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 relative"
                  >
                    <InputField
                      label="Name of Lender"
                      name={`debt_details.${index}.lender_name`}
                      register={register}
                    />
                    <MaskedInputField
                      label="Remaining Balance"
                      name={`debt_details.${index}.remaining_balance`}
                      control={control}
                      error={errors.debt_details?.[index]?.remaining_balance}
                      mask={Number}
                      scale={2}
                      thousandsSeparator=","
                      padFractionalZeros={false}
                      radix="."
                      placeholder="$50,000.00"
                    />
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="absolute top-0 right-0 text-red-500 hover:text-red-700"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    append({ lender_name: "", remaining_balance: "" })
                  }
                  className="font-medium text-purple-600 hover:text-purple-800"
                >
                  + Other Debt
                </button>
                {errors.debt_details && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.debt_details.message}
                  </p>
                )}
              </div>
            )}

            <StepNavigation backPath="/loan/step-2" nextDisabled={!isValid} />
          </form>
        </div>
        {/* Sidebar */}
        <div className="p-6 bg-purple-50 rounded-lg h-fit">
          <h3 className="text-lg font-bold text-purple-800">Step 3</h3>
          <h4 className="text-xl font-bold mt-1">Company Financials</h4>
          <p className="mt-2 text-gray-600">
            Your company's financial details are one factor that will determine
            how much financing your business can qualify to receive.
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

// Helper Components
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
      {...register(name, { valueAsNumber: type === "number" })}
      placeholder={placeholder}
      className="w-full border px-3 py-2 rounded border-gray-300"
    />
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);

const RadioGroup = ({ label, name, control, error, options }) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <div className="flex items-center space-x-4">
      {options.map((opt) => (
        <label key={String(opt.value)} className="flex items-center">
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <input
                type="radio"
                {...field}
                value={String(opt.value)}
                checked={field.value === opt.value}
                onChange={() => field.onChange(opt.value)}
                className="h-4 w-4"
              />
            )}
          />
          <span className="ml-2">{opt.label}</span>
        </label>
      ))}
    </div>
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);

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
          onAccept={(value) => field.onChange(value)}
          placeholder={placeholder}
          className="w-full border px-3 py-2 rounded border-gray-300"
        />
      )}
    />
    {error && <p className="text-red-500 text-sm mt-1">{error.message}</p>}
  </div>
);
