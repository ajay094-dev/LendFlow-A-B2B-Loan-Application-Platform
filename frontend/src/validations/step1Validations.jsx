import * as yup from 'yup';

export const step1Schema = yup.object({
  funding_purpose: yup
    .array()
    .of(yup.string())
    .min(1, "Please select at least one purpose")
    .required(),
  loan_amount: yup
    .number()
    .typeError("Loan amount is required")
    .positive("Loan amount must be positive")
    .required("Loan amount is required"),
  business_role: yup.string().required("Please select your role"),
  business_name: yup.string().required("Business name is required"),
  alternate_name: yup.string(),
  business_address: yup.string().required("Address is required"),
  city: yup.string().required("City is required"),
  state: yup.string().required("State is required"),
  zip_code: yup.string().required("Zip code is required"),
  business_phone_number: yup
    .string()
    .required("Phone number is required")
    .matches(/^\d{10}$/, "Must be a valid 10-digit phone number"),
  is_franchise: yup.boolean(),
});
