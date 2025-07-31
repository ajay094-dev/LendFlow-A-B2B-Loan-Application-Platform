import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { LoanFormProvider } from './context/LoanFormContext';
import { AuthProvider } from './context/AuthContext';
import LoanFormRoutes from './routes/LoanFormRoutes';
import LoginPage from './pages/Login';
import ProtectedRoute from './routes/ProtectedRoute';
import RegistrationPage from './pages/RegistrationPage';
import EmailVerificationPage from './pages/EmailVerificationPage';
import SubmissionSuccessPage from './pages/SubmissionSuccessPage';
import PrequalificationResultPage from './pages/PrequalificationResultPage';
import PrequalificationPage from './pages/PrequalificationPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedLayout from './layouts/ProtectedLayout';
import BotpressChat from './components/BotpressChat'; 
import ApplicationDetailPage from './admin/ApplicationDetailPage';
import AdminDashboard from './admin/AdminDashboard';
import AdminRoute from './routes/AdminRoute';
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
           <Route path="/register" element={<RegistrationPage />} />
           <Route path="/verify-email/:key" element={<EmailVerificationPage />} />
            <Route path="/prequalification" element={<PrequalificationPage />} />
            <Route path="/prequalification/result" element={<PrequalificationResultPage />} />
            <Route path="/" element={<PrequalificationPage />} />
            <Route element={<ProtectedRoute />}>
            <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/loan/*"
            element={
              <LoanFormProvider>
                <LoanFormRoutes />
              </LoanFormProvider>
            }
          />
          <Route path="/loan/submitted" element={<SubmissionSuccessPage />} />
          
            </Route>
            <Route element={<AdminRoute />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/application/:id" element={<ApplicationDetailPage />} />
                {/* We'll add the detail page route here later */}
            </Route>
            </Route>
        </Routes>
      </BrowserRouter>
      </AuthProvider>
      <BotpressChat />
    </QueryClientProvider>
  );
}

export default App;