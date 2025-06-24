import React, { useEffect } from 'react';
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  Select,
  FormErrorMessage,
  Text
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const personalInfoSchema = yup.object().shape({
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

const Step1Personal = ({ formData, onChange, onNext, isSaving, serverErrors }) => { // Receive serverErrors
  const { register, handleSubmit, formState: { errors }, watch, setError, clearErrors } = useForm({ // Destructure setError, clearErrors
    resolver: yupResolver(personalInfoSchema),
    defaultValues: formData,
    mode: 'onBlur',
  });

  // Effect to trigger auto-save in App.js when form values change
  useEffect(() => {
    const subscription = watch((value) => {
      onChange(value);
    });
    return () => subscription.unsubscribe();
  }, [onChange, watch]);

  // Effect to apply server-side errors to React Hook Form
  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      clearErrors(); // Clear all existing RHF errors
      for (const field in serverErrors) {
        if (serverErrors.hasOwnProperty(field)) {
          const message = Array.isArray(serverErrors[field])
            ? serverErrors[field].join(', ')
            : serverErrors[field];
          setError(field, { type: 'server', message: message });
        }
      }
    } else {
      // If serverErrors is empty or null, clear all server-side errors from RHF
      clearErrors();
    }
  }, [serverErrors, setError, clearErrors]);

  const onSubmit = (data) => {
    clearErrors(); // Clear RHF errors before submission
    onNext(data);
  };

  const states = [
    { value: '', label: 'Select a state' },
    { value: 'AL', label: 'Alabama' }, { value: 'AK', label: 'Alaska' }, { value: 'AZ', label: 'Arizona' },
    { value: 'AR', label: 'Arkansas' }, { value: 'CA', label: 'California' }, { value: 'CO', label: 'Colorado' },
    { value: 'CT', label: 'Connecticut' }, { value: 'DE', label: 'Delaware' }, { value: 'FL', label: 'Florida' },
    { value: 'GA', label: 'Georgia' }, { value: 'HI', label: 'Hawaii' }, { value: 'ID', 'label': 'Idaho' },
    { value: 'IL', label: 'Illinois' }, { value: 'IN', label: 'Indiana' }, { value: 'IA', label: 'Iowa' },
    { value: 'KS', label: 'Kansas' }, { value: 'KY', label: 'Kentucky' }, { value: 'LA', label: 'Louisiana' },
    { value: 'ME', label: 'Maine' }, { value: 'MD', label: 'Maryland' }, { value: 'MA', label: 'Massachusetts' },
    { value: 'MI', label: 'Michigan' }, { value: 'MN', label: 'Minnesota' }, { value: 'MS', label: 'Mississippi' },
    { value: 'MO', label: 'Missouri' }, { value: 'MT', label: 'Montana' }, { value: 'NE', label: 'Nebraska' },
    { value: 'NV', label: 'Nevada' }, { value: 'NH', label: 'New Hampshire' }, { value: 'NJ', label: 'New Jersey' },
    { value: 'NM', label: 'New Mexico' }, { value: 'NY', label: 'New York' }, { value: 'NC', label: 'North Carolina' },
    { value: 'ND', label: 'North Dakota' }, { value: 'OH', label: 'Ohio' }, { value: 'OK', label: 'Oklahoma' },
    { value: 'OR', label: 'Oregon' }, { value: 'PA', label: 'Pennsylvania' }, { value: 'RI', label: 'Rhode Island' },
    { value: 'SC', label: 'South Carolina' }, { value: 'SD', label: 'South Dakota' }, { value: 'TN', label: 'Tennessee' },
    { value: 'TX', label: 'Texas' }, { value: 'UT', label: 'Utah' }, { value: 'VT', label: 'Vermont' },
    { value: 'VA', label: 'Virginia' }, { value: 'WA', label: 'Washington' }, { value: 'WV', label: 'West Virginia' },
    { value: 'WI', label: 'Wisconsin' }, { value: 'WY', label: 'Wyoming' }
  ];

  return (
    <Box as="form" onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={4} align="stretch">
        <Box mb={6}>
          <Text fontSize="2xl" fontWeight="bold">Personal Info</Text>
          <Text fontSize="md" color="gray.600">To complete your application, we need to collect information about you.</Text>
        </Box>

        <FormControl id="first_name" isRequired isInvalid={!!errors.first_name}>
          <FormLabel>First Name</FormLabel>
          <Input {...register("first_name")} />
          <FormErrorMessage>{errors.first_name?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="last_name" isRequired isInvalid={!!errors.last_name}>
          <FormLabel>Last Name</FormLabel>
          <Input {...register("last_name")} />
          <FormErrorMessage>{errors.last_name?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="email" isRequired isInvalid={!!errors.email}>
          <FormLabel>Email</FormLabel>
          <Input type="email" {...register("email")} />
          <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="phone_number" isRequired isInvalid={!!errors.phone_number}>
          <FormLabel>Phone Number</FormLabel>
          <Input {...register("phone_number")} />
          <FormErrorMessage>{errors.phone_number?.message}</FormErrorMessage>
        </FormControl>

        <FormControl id="street" isRequired isInvalid={!!errors.street}>
          <FormLabel>Address</FormLabel>
          <Input {...register("street")} />
          <FormErrorMessage>{errors.street?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="city" isRequired isInvalid={!!errors.city}>
          <FormLabel>City</FormLabel>
          <Input {...register("city")} />
          <FormErrorMessage>{errors.city?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="state" isRequired isInvalid={!!errors.state}>
          <FormLabel>State</FormLabel>
          <Select {...register("state")} placeholder="Select a state">
            {states.map((state) => (
              <option key={state.value} value={state.value}>
                {state.label}
              </option>
            ))}
          </Select>
          <FormErrorMessage>{errors.state?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="zip_code" isRequired isInvalid={!!errors.zip_code}>
          <FormLabel>Zip Code</FormLabel>
          <Input {...register("zip_code")} />
          <FormErrorMessage>{errors.zip_code?.message}</FormErrorMessage>
        </FormControl>

        <Button type="submit" colorScheme="brand" isLoading={isSaving} loadingText="Saving..." width="full" mt={6}>
          Continue
        </Button>
      </VStack>
    </Box>
  );
};

export default Step1Personal;