import React, { useState } from 'react';
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { useLoanForm } from "../../context/LoanFormContext";
import { useAutosave } from "../../hooks/useAutosave";
import ProgressStepper from "./ProgressStepper";
import StepNavigation from "./StepNavigation";
import ReactGA from "react-ga4";
import useTimeOnPageTracker from "../../hooks/useTimeOnPageTracker";
import { IMaskInput } from "react-imask";
import { ownerSchema, step4Schema } from "../../validations/step4Validations";

// Updated Modal Form for adding/editing an owner
const OwnerFormModal = ({ onSave, onCancel, defaultValues }) => {
  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(ownerSchema),
    defaultValues,
  });

  const addressSameAsBusiness = watch("addressSameAsBusiness");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-4">
          {defaultValues?.firstName ? "Edit" : "Add"} Owner Information
        </h3>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="First Name"
              name="firstName"
              register={register}
              error={errors.firstName}
            />
            <InputField
              label="Last Name"
              name="lastName"
              register={register}
              error={errors.lastName}
            />
            <InputField
              label="Date of Birth"
              name="dob"
              type="date"
              register={register}
              error={errors.dob}
            />
            <MaskedInputField
              label="Social Security #"
              name="ssn"
              control={control}
              error={errors.ssn}
              mask="000-00-0000"
              placeholder="XXX-XX-XXXX"
            />
            <InputField
              label="Job Title"
              name="jobTitle"
              register={register}
              error={errors.jobTitle}
            />
            <InputField
              label="Ownership %"
              name="ownershipPercentage"
              type="number"
              register={register}
              error={errors.ownershipPercentage}
            />
            <InputField
              label="Email Address"
              name="email"
              type="email"
              register={register}
              error={errors.email}
            />
            <MaskedInputField
              label="Mobile Number"
              name="mobileNumber"
              control={control}
              error={errors.mobileNumber}
              mask="(000) 000-0000"
              placeholder="(123) 456-7890"
            />
          </div>
          <hr />
          <h4 className="font-semibold pt-2">Address</h4>
          <div className="flex items-center">
            <input
              type="checkbox"
              {...register("addressSameAsBusiness")}
              id="addressSameAsBusiness"
              className="h-4 w-4 rounded border-gray-300"
            />
            <label
              htmlFor="addressSameAsBusiness"
              className="ml-2 block text-sm text-gray-900"
            >
              My home address is the same as the business address
            </label>
          </div>

          {!addressSameAsBusiness && (
            <div className="space-y-4 pt-2">
              <InputField
                label="Address"
                name="address"
                register={register}
                error={errors.address}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  name="zipCode"
                  register={register}
                  error={errors.zipCode}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700"
            >
              Save Owner
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Step4OwnershipInfo() {
  const navigate = useNavigate();
  const { applicationData } = useLoanForm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(step4Schema),
    defaultValues: { owners: applicationData.ownership_info?.owners || [] },
    mode: "onChange",
  });

  const { fields, append, update, remove } = useFieldArray({
    control,
    name: "owners",
  });

  useTimeOnPageTracker("Step 4 - Ownership Info");

  const { flush } = useAutosave(watch, "ownership_info");

  const openAddModal = () => {
    setEditingIndex(null);
    setIsModalOpen(true);
  };

  const openEditModal = (index) => {
    setEditingIndex(index);
    setIsModalOpen(true);
  };

  const handleSaveOwner = (data) => {
    if (editingIndex !== null) {
      update(editingIndex, data);
    } else {
      append(data);
    }
    setIsModalOpen(false);
    setEditingIndex(null);
  };

  const onSubmit = () => {
    ReactGA.event({
      category: "Main Application Funnel",
      action: "complete_application_step",
      label: "Step 4 - Ownership Info", // A descriptive label for the step
    });
    flush(); // Ensure autosave is triggered before navigation
    navigate("/loan/step-5"); // Or to the final submission/document upload page
  };

  const totalOwnership = watch("owners", []).reduce(
    (sum, owner) => sum + (Number(owner.ownershipPercentage) || 0),
    0
  );

  return (
    <div className="max-w-5xl mx-auto mt-8 px-4">
      <ProgressStepper currentStep={4} />
      {isModalOpen && (
        <OwnerFormModal
          onSave={handleSaveOwner}
          onCancel={() => setIsModalOpen(false)}
          defaultValues={editingIndex !== null ? fields[editingIndex] : {}}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-2">Owner Information</h2>
          <p className="text-gray-600 mb-4">
            Tell us about all the owners and key executives of this business.
          </p>

          <div className="p-4 bg-gray-50 rounded-md border">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-lg">Owners</h3>
              <span className="font-bold text-gray-700">
                Total Ownership: {totalOwnership}%
              </span>
            </div>

            {fields.length > 0 ? (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-2 font-semibold">#</th>
                    <th className="p-2 font-semibold">Name</th>
                    <th className="p-2 font-semibold">Ownership %</th>
                    <th className="p-2 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((owner, index) => (
                    <tr key={owner.id} className="border-b last:border-b-0">
                      <td className="p-2">{index + 1}</td>
                      <td className="p-2">
                        {owner.firstName} {owner.lastName}
                      </td>
                      <td className="p-2">{owner.ownershipPercentage}%</td>
                      <td className="p-2">
                        <button
                          onClick={() => openEditModal(index)}
                          className="font-medium text-purple-600 hover:text-purple-800 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => remove(index)}
                          className="font-medium text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-center text-gray-500 py-4">
                No owners have been added yet.
              </p>
            )}

            <button
              onClick={openAddModal}
              className="mt-4 font-medium text-purple-600 hover:text-purple-800"
            >
              + Add Owner
            </button>
            {errors.owners && (
              <p className="text-red-500 text-sm mt-2">
                {errors.owners.message || errors.owners.root?.message}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <StepNavigation backPath="/loan/step-3" nextDisabled={!isValid} />
          </form>
        </div>
        <div className="p-6 bg-purple-50 rounded-lg h-fit">
          <h3 className="text-lg font-bold text-purple-800">Step 4</h3>
          <h4 className="text-xl font-bold mt-1">Ownership Details</h4>
          <p className="mt-2 text-gray-600">
            Tell us about all the owners and key executives of this business.
            This information is required for regulatory purposes.
          </p>
          <hr className="my-6" />
          <h4 className="font-semibold">Questions?</h4>
          <p className="mt-1 text-gray-600">Use the chat bot for assistance.</p>
        </div>
      </div>
    </div>
  );
}

// Reusable helper component for the modal form
const InputField = ({
  label,
  name,
  type = "text",
  register,
  error,
  placeholder,
}) => (
  <div>
    <label className="block font-medium text-sm">{label}</label>
    <input
      type={type}
      {...register(name)}
      placeholder={placeholder}
      className="w-full border px-3 py-2 rounded mt-1 border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
    />
    {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
  </div>
);

const MaskedInputField = ({
  label,
  name,
  control,
  error,
  mask,
  placeholder,
}) => (
  <div>
    <label className="block font-medium text-sm">{label}</label>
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
          className="w-full border px-3 py-2 rounded mt-1 border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
        />
      )}
    />
    {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
  </div>
);