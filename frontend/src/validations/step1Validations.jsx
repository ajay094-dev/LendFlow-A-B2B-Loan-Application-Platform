import * as yup from 'yup';

export const schema = yup.object({
    funding_purpose: yup.array().of(yup.string()).min(1, 'Please select at least one purpose').required(),
    loan_amount: yup.string() // Loan amount is now a string due to formatting
        .required('Loan amount is required')
        .transform(value => value.replace(/[$,]/g, '')) // Remove formatting for validation
        .matches(/^\d+(\.\d{1,2})?$/, 'Must be a valid number')
        .test('positive', 'Must be a positive number', value => parseFloat(value) > 0),
    business_role: yup.string().required('Please select your role'),
    business_name: yup.string().required('Business name is required'),
    alternate_name: yup.string(),
    business_address: yup.string().required('Address is required'),
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    zip_code: yup.string().required('Zip code is required'),
    business_phone_number: yup.string()
        .required('Phone number is required')
        .matches(/^\(\d{3}\) \d{3}-\d{4}$/, 'Must be a valid phone number format'), // Validate the masked format
    is_franchise: yup.boolean(),
});