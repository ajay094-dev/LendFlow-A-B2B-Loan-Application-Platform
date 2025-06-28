import * as yup from 'yup';

export const sensitiveInfoSchema = yup.object().shape({
  ssn: yup.string()
  .trim()
  .required('SSN is required.')
  .matches(/^\d{3}-\d{2}-\d{4}$/, 'SSN must be in the format XXX-XX-XXXX.')
  .test('not-all-zeros', 'Invalid SSN.', value => value && value.replace(/\D/g, '') !== '000000000'),
  dob: yup
  .date()
  .transform((value, originalValue) => {
    return originalValue === '' ? null : new Date(originalValue);
  })
  .nullable()
  .required('Birth Date is required.')
  .max(new Date(new Date().setFullYear(new Date().getFullYear() - 16)), 'You must be at least 16 years old.')
  .min(new Date(new Date().setFullYear(new Date().getFullYear() - 120)), 'Date of birth is too old.'),
});