import React, { useEffect } from 'react';
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
  Flex,
  Spacer,
  Text,
  FormErrorMessage
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import InputMask from 'react-input-mask';

const sensitiveInfoSchema = yup.object().shape({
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

const Step2Sensitive = ({ formData, onChange, onNext, onBack, isSaving, serverErrors }) => { // Receive serverErrors
  const { register, handleSubmit, formState: { errors }, watch, setError, clearErrors, control } = useForm({ // Destructure setError, clearErrors
    resolver: yupResolver(sensitiveInfoSchema),
    defaultValues: formData,
    mode: 'onBlur',
  });

  // Effect to keep parent App.js state in sync (for back/forth navigation)
  useEffect(() => {
    const subscription = watch((value) => {
      onChange(value);
    });
    return () => subscription.unsubscribe();
  }, [onChange, watch]);

  // Effect to apply server-side errors to React Hook Form
  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      clearErrors();
      for (const field in serverErrors) {
        if (serverErrors.hasOwnProperty(field)) {
          const message = Array.isArray(serverErrors[field])
            ? serverErrors[field].join(', ')
            : serverErrors[field];
          setError(field, { type: 'server', message: message });
        }
      }
    } else {
      clearErrors();
    }
  }, [serverErrors, setError, clearErrors]);

  const onSubmit = (data) => {
    clearErrors(); // Clear RHF errors before submission
    if (data.ssn) {
        data.ssn = data.ssn.replace(/\D/g, '');
    }
    if (data.dob instanceof Date) {
        data.dob = data.dob.toISOString().split('T')[0];
    }
    onNext(data);
  };

  return (
    <Box as="form" onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={4} align="stretch">
        <Box mb={6}>
          <Text fontSize="2xl" fontWeight="bold">SSN</Text>
        </Box>

        <FormControl id="ssn" isRequired isInvalid={!!errors.ssn}>
          <FormLabel>SSN</FormLabel>
          <Controller 
            name="ssn"
            control={control}
            defaultValue={formData.ssn || ''} 
            render={({ field }) => (
                <InputMask
                mask="999-99-9999"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                >
                {(inputProps) => (
                    <Input
                    {...inputProps}
                    inputRef={inputProps.ref} // 👈 KEY LINE to allow typing
                    placeholder="XXX-XX-XXXX"
                    type="text"
                    />
                )}
                </InputMask>
            )}
            />
          <FormErrorMessage>{errors.ssn?.message}</FormErrorMessage>
        </FormControl>
        <FormControl id="dob" isRequired isInvalid={!!errors.dob}>
          <FormLabel>Birth Date *</FormLabel>
          <Input
            type="date"
            {...register("dob")}
          />
          <FormErrorMessage>{errors.dob?.message}</FormErrorMessage>
        </FormControl>

        <Flex mt={6}>
          <Button variant="outline" colorScheme="gray" onClick={onBack} isDisabled={isSaving} size="md">
            Back
          </Button>
          <Spacer />
          <Button type="submit" colorScheme="brand" isLoading={isSaving} loadingText="Saving..." size="md">
            Continue
          </Button>
        </Flex>
      </VStack>
    </Box>
  );
};

export default Step2Sensitive;