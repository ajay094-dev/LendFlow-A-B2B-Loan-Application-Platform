import * as yup from 'yup';

export const ownerSchema = yup.object({
    firstName: yup.string().required('First name is required'),
    lastName: yup.string().required('Last name is required'),
    dob: yup.date()
        .typeError('A valid date is required')
        .required('Date of birth is required')
        .max(new Date(), 'Date of birth cannot be in the future'),
    ssn: yup.string()
        .required('SSN is required')
        .matches(/^\d{9}$/, 'Must be a valid 9-digit SSN'),
    jobTitle: yup.string().required('Job title is required'),
    ownershipPercentage: yup.number().typeError('Must be a number').min(0).max(100).required('Ownership % is required'),
    email: yup.string().email('Must be a valid email').required('Email is required'),
    mobileNumber: yup.string()
        .required('Mobile number is required')
        .matches(/^\d{10}$/, 'Must be a valid 10-digit phone number'),
    addressSameAsBusiness: yup.boolean(),
    address: yup.string().when('addressSameAsBusiness', {
        is: false,
        then: schema => schema.required('Address is required'),
    }),
    city: yup.string().when('addressSameAsBusiness', {
        is: false,
        then: schema => schema.required('City is required'),
    }),
    state: yup.string().when('addressSameAsBusiness', {
        is: false,
        then: schema => schema.required('State is required'),
    }),
    zipCode: yup.string().when('addressSameAsBusiness', {
        is: false,
        then: schema => schema.required('Zip code is required'),
    }),
});

export const step4Schema = yup.object({
    owners: yup.array().of(ownerSchema)
        .min(1, 'Please add at least one owner.')
        .test('total-ownership', 'Total ownership must be 51% or more.', (owners) => {
            if (!owners || owners.length === 0) return false;
            const total = owners.reduce((sum, owner) => sum + (owner.ownershipPercentage || 0), 0);
            return total >= 51;
        }),
});