import * as yup from 'yup';

export const step2Schema = yup.object({
    legal_structure: yup.string().required('Please select a legal structure'),
    tax_id_type: yup.string().required('Please select a Tax ID option'),
   tax_id_number: yup.string().when('tax_id_type', {
    is: (val) => val === 'EIN' || val === 'ITIN_SSN',
    then: (schema) => schema
        .required('Tax ID number is required')
        .matches(/^\d{9}$/, 'Must be a valid 9-digit Tax ID'), // Checks for 9 digits
}),
    industry: yup.string().required('Please select an industry'),
    sub_industry: yup.string(),
    date_business_started: yup.date()
        .typeError('A valid date is required')
        .required('Date is required')
        .max(new Date(), 'The business start date cannot be in the future'),
    state_of_incorporation: yup.string().required('Please select a state'),
});