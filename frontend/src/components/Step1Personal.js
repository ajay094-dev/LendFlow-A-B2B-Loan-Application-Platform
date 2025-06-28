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
import { personalInfoSchema } from '../schemas/personalInfoSchema';
import { states } from '../data/statesList';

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