import * as yup from 'yup';

export const personalInfoSchema = yup.object().shape({
  first_name: yup.string().trim().required('First name is required.')
    .min(2, 'First name must be at least 2 characters.')
    .max(100, 'First name cannot exceed 100 characters.')
    .matches(/^[a-zA-Z\s'-]+$/, 'First name contains invalid characters.'),
  last_name: yup.string().trim().required('Last name is required.')
    .min(2, 'Last name must be at least 2 characters.')
    .max(100, 'Last name cannot exceed 100 characters.')
    .matches(/^[a-zA-Z\s'-]+$/, 'Last name contains invalid characters.'),
  email: yup.string().trim().required('Email is required.').email('Invalid email format.'),
  phone_number: yup.string().trim().required('Phone number is required.')
    .matches(/^\D*\d{10}\D*$/, 'Phone number must be 10 digits.'),
  street: yup.string().trim().required('Address is required.').max(255, 'Address is too long.'),
  city: yup.string().trim().required('City is required.').max(100, 'City name is too long.'),
  state: yup.string().trim().required('State is required.')
    .oneOf([
      'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
    ], 'Invalid state selected.'),
  zip_code: yup.string().trim().required('Zip code is required.')
    .matches(/^\d{5}(-\d{4})?$/, 'Zip code must be 5 digits or 5+4 (e.g., 12345 or 12345-6789).'),
});