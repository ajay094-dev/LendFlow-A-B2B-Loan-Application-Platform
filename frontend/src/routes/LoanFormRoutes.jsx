import { Routes, Route } from "react-router-dom";
import Step1BusinessDetails from "../components/LoanForm/Step1BusinessDetails";
import Step2CompanyInfo from "../components/LoanForm/Step2CompanyInfo";
import Step3Financials from "../components/LoanForm/Step3Financials";
import Step4OwnershipInfo from "../components/LoanForm/Step4OwnershipInfo";
import Step5Documents from "../components/LoanForm/Step5Documents";

export default function LoanFormRoutes() {
  return (
    <Routes>
      <Route path="/step-1" element={<Step1BusinessDetails />} />
      <Route path="/step-2" element={<Step2CompanyInfo />} />
      <Route path="/step-3" element={<Step3Financials />} />
      <Route path="/step-4" element={<Step4OwnershipInfo />} />
      <Route path="/step-5" element={<Step5Documents />} />
    </Routes>
  );
}