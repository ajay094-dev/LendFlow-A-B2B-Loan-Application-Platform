import React from 'react';
import { Box, Button, Text, VStack, Heading, Flex, Spacer } from '@chakra-ui/react';

const Step3Confirmation = ({ formData, onSubmit, isSaving, isCompleted, onBack }) => {
  return (
    <Box textAlign="center">
      {isCompleted ? (
        <VStack spacing={4}>
          <Heading size="lg" color="green.500">🥳 Data Submitted Successfully! 🎉</Heading>
          <Text fontSize="md">Your information has been securely recorded.</Text>
          <Text>Thank you for completing the onboarding process.</Text>
        </VStack>
      ) : (
        <VStack spacing={4} align="stretch">
          <Heading size="md" mb={4}>Review Your Information</Heading>
          <Box p={4} borderWidth={1} borderRadius="md" width="full" textAlign="left" bg="gray.50">
            <Text fontWeight="bold" fontSize="lg" mb={2} color="brand.700">Personal Information:</Text>
            <Text>Name: {formData.personalInfo.first_name} {formData.personalInfo.last_name}</Text>
            <Text>Email: {formData.personalInfo.email}</Text>
            <Text>Phone: {formData.personalInfo.phone_number}</Text>
            <Text>Address: {formData.personalInfo.street}, {formData.personalInfo.city}, {formData.personalInfo.state}, {formData.personalInfo.zip_code}</Text>
          </Box>
          <Box p={4} borderWidth={1} borderRadius="md" width="full" textAlign="left" bg="gray.50">
            <Text fontWeight="bold" fontSize="lg" mb={2} color="brand.700">Sensitive Information:</Text>
            <Text>SSN: ***-**-{formData.sensitiveInfo.ssn?.slice(-4) || 'XXXX'}</Text>
            <Text>DOB: {formData.sensitiveInfo.dob || 'Not provided'}</Text>
            <Text fontSize="sm" color="gray.500" mt={2}>
                (Sensitive data is masked for your protection.)
            </Text>
          </Box>
          <Flex mt={6}> 
            <Button variant="outline" colorScheme="gray" onClick={onBack} isDisabled={isSaving} size="md">
              Back
            </Button>
            <Spacer /> 
            <Button colorScheme="brand" onClick={onSubmit} isLoading={isSaving} loadingText="Submitting..." size="md">
              Confirm & Submit
            </Button>
          </Flex>
        </VStack>
      )}
    </Box>
  );
};

export default Step3Confirmation;