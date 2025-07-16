// // frontend/src/App.js

// import React, { useState, useCallback, useEffect } from 'react';
// import {
//   Box,
//   Flex,
//   Heading,
//   Progress,
//   Container,
//   Spinner,
//   Text,
//   // extendTheme, // Defined in index.js
//   // ChakraProvider, // Wrapped in index.js
// } from '@chakra-ui/react';

// // Import react-hot-toast
// import { Toaster, toast } from 'react-hot-toast';

// import Step1Personal from './components/Step1Personal';
// import Step2Sensitive from './components/Step2Sensitive';
// import Step3Confirmation from './components/Step3Confirmation';
// import axios from 'axios';
// import { debounce } from 'lodash';

// const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

// // customTheme definition is now only in index.js, remove it from here if it's duplicated.

// function App() {
//   const [formData, setFormData] = useState({
//     personalInfo: {},
//     sensitiveInfo: {},
//     userProfileId: null,
//     currentStep: 1,
//     isCompleted: false,
//   });
//   const [isSaving, setIsSaving] = useState(false);
//   const [serverErrors, setServerErrors] = useState({}); // To hold server-side validation errors

//   // Debounced auto-save function for Step 1
//   const autoSave = useCallback(
//     debounce(async (data, profileId) => {
//       if (!profileId || Object.keys(data).length === 0) return;

//       setIsSaving(true);
//       const autoSaveToastId = toast.loading(
//         <Box color='white' p={1} bg='blue.500' borderRadius="md" display="flex" alignItems="center">
//           <Spinner size="sm" mr={2} />
//           <Text>Saving...</Text>
//         </Box>,
//         {
//           position: "top-right",
//           duration: Infinity, // Keep open until manually dismissed
//           style: {
//             background: 'transparent',
//             boxShadow: 'none',
//           }
//         }
//       );

//       try {
//         await axios.patch(`${API_BASE_URL}/onboarding/step1/${profileId}/`, data);
//         toast.success("Saved!", {
//           id: autoSaveToastId,
//           duration: 1500,
//           position: "top-right",
//         });
//       } catch (error) {
//         toast.error("Auto-save failed.", {
//           id: autoSaveToastId,
//           duration: 3000,
//           position: "top-right",
//           description: "Please check your network or try again.",
//         });
//         console.error("Auto-save failed:", error.response?.data || error.message);
//       } finally {
//         setIsSaving(false);
//       }
//     }, 1500),
//     []
//   );

//   useEffect(() => {
//     if (formData.userProfileId && formData.currentStep === 1) {
//       autoSave(formData.personalInfo, formData.userProfileId);
//     }
//   }, [formData.personalInfo, formData.userProfileId, formData.currentStep, autoSave]);


//   const handlePersonalInfoChange = useCallback((data) => {
//     setFormData((prev) => ({
//       ...prev,
//       personalInfo: { ...prev.personalInfo, ...data },
//     }));
//   }, []);

//   const handleSensitiveInfoChange = useCallback((data) => {
//     setFormData((prev) => ({
//       ...prev,
//       sensitiveInfo: { ...prev.sensitiveInfo, ...data },
//     }));
//   }, []);


//   const handleNext = async (currentStepData) => {
//     autoSave.cancel();

//     setIsSaving(true);
//     setServerErrors({}); // Clear previous server errors

//     const submitToastId = toast.loading(
//       <Box color='white' p={1} bg='blue.500' borderRadius="md" display="flex" alignItems="center">
//         <Spinner size="sm" mr={2} />
//         <Text>Saving...</Text>
//       </Box>,
//       {
//         position: "top-right",
//         duration: Infinity,
//         style: {
//           background: 'transparent',
//           boxShadow: 'none',
//         }
//       }
//     );

//     try {
//       if (formData.currentStep === 1) {
//         let response;
//         if (formData.userProfileId) {
//           response = await axios.patch(`${API_BASE_URL}/onboarding/step1/${formData.userProfileId}/`, currentStepData);
//         } else {
//           response = await axios.post(`${API_BASE_URL}/onboarding/step1/`, currentStepData);
//         }
//         setFormData((prev) => ({
//           ...prev,
//           userProfileId: response.data.id,
//           personalInfo: { ...prev.personalInfo, ...currentStepData },
//           currentStep: 2,
//         }));
//         toast.success("Personal Info Saved!", {
//           id: submitToastId,
//           duration: 1500,
//           position: "top-right",
//         });

//       } else if (formData.currentStep === 2) {
//         await axios.post(`${API_BASE_URL}/onboarding/step2/${formData.userProfileId}/`, currentStepData);
//         setFormData((prev) => ({
//           ...prev,
//           sensitiveInfo: { ...prev.sensitiveInfo, ...currentStepData },
//           currentStep: 3,
//         }));
//         toast.success("Sensitive Info Saved!", {
//           id: submitToastId,
//           duration: 1500,
//           position: "top-right",
//         });
//       }
//     } catch (error) {
//       console.error("Error saving data:", error.response?.data || error.message);
//       let errorDescription = "An error occurred. Please try again.";
//       const backendErrors = error.response?.data;

//       if (backendErrors) {
//         if (typeof backendErrors === 'object' && !Array.isArray(backendErrors)) {
//           setServerErrors(backendErrors);
//           errorDescription = Object.entries(backendErrors)
//             .map(([field, msgs]) => `${field.replace(/_/g, ' ')}: ${msgs.join(', ')}`)
//             .join('; ');
//         } else if (typeof backendErrors === 'string') {
//           errorDescription = backendErrors;
//         } else if (Array.isArray(backendErrors) && backendErrors.length > 0) {
//           errorDescription = backendErrors.join('; ');
//         }
//       }

//       toast.error("Submission failed.", {
//         id: submitToastId,
//         description: errorDescription,
//         duration: 5000,
//         position: "top-right",
//       });
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleBack = useCallback(() => {
//     setServerErrors({}); // Clear server errors on navigation back
//     setFormData((prev) => ({
//       ...prev,
//       currentStep: prev.currentStep - 1,
//       isCompleted: false,
//     }));
//   }, []);

//   const handleSubmit = async () => {
//     if (!formData.userProfileId) {
//         toast.error("No profile to submit.", {
//             duration: 3000,
//             position: "top-right",
//         });
//         return;
//     }

//     setIsSaving(true);
//     try {
//       await axios.post(`${API_BASE_URL}/onboarding/submit/${formData.userProfileId}/`);
//       setFormData((prev) => ({ ...prev, isCompleted: true }));
//       toast.success("Data submitted successfully!", {
//         duration: 5000,
//         position: "top-right",
//       });
//     } catch (error) {
//       console.error("Error submitting data:", error.response?.data || error.message);
//       toast.error("Submission failed.", {
//         description: "An error occurred during final submission.",
//         duration: 5000,
//         position: "top-right",
//       });
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const renderStep = () => {
//     switch (formData.currentStep) {
//       case 1:
//         return (
//           <Step1Personal
//             formData={formData.personalInfo}
//             onChange={handlePersonalInfoChange}
//             onNext={handleNext}
//             isSaving={isSaving}
//             serverErrors={serverErrors} // Pass serverErrors
//           />
//         );
//       case 2:
//         return (
//           <Step2Sensitive
//             formData={formData.sensitiveInfo}
//             onChange={handleSensitiveInfoChange}
//             onNext={handleNext}
//             onBack={handleBack}
//             isSaving={isSaving}
//             serverErrors={serverErrors} // Pass serverErrors
//           />
//         );
//       case 3:
//         return (
//           <Step3Confirmation
//             formData={formData}
//             onSubmit={handleSubmit}
//             isSaving={isSaving}
//             isCompleted={formData.isCompleted}
//             onBack={handleBack}
//           />
//         );
//       default:
//         return null;
//     }
//   };

//   return (
//     <Box bg="gray.100" minH="100vh" py={10}>
//       <Container maxW="container.md">
//         <Flex justify="center" mb={8}>
//           <Heading as="h1" size="xl" color="brand.500" letterSpacing="tight">
//             Lend<Text as="span" color="black">API</Text>
//           </Heading>
//         </Flex>

//         <Box
//           p={6}
//           borderWidth={1}
//           borderRadius="lg"
//           shadow="lg"
//           bg="white"
//         >
//           <Progress value={(formData.currentStep / 3) * 100} mb={8} size="sm" colorScheme="brand" />
//           {renderStep()}
//         </Box>
//       </Container>
//     </Box>
//   );
// }

// export default App;
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { LoanFormProvider } from './context/LoanFormContext';
import { AuthProvider } from './context/AuthContext';
import LoanFormRoutes from './routes/LoanFormRoutes';
import LoginPage from './pages/Login';
import ProtectedRoute from './routes/ProtectedRoute';

// Create a client
const queryClient = new QueryClient();

function App() {
  return (
    // Provide the client to your App
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
           <Route path="/login" element={<LoginPage />} />
           <Route path="/" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
          <Route
            path="/loan/*"
            element={
              // Wrap the form routes with our state provider
              <LoanFormProvider>
                <LoanFormRoutes />
              </LoanFormProvider>
            }
          />
            </Route>
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;