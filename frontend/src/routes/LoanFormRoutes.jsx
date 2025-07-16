import { Routes, Route } from "react-router-dom";
import Step1BusinessDetails from "../components/LoanForm/Step1BusinessDetails";
import Step2OwnershipInfo from "../components/LoanForm/Step2OwnershipInfo";
import Step3Financial from "../components/LoanForm/Step3Financial";
import Step4DocumentUpload from "../components/LoanForm/Step4DocumentUpload";

export default function LoanFormRoutes() {
  return (
    <Routes>
      <Route path="/step-1" element={<Step1BusinessDetails />} />
      <Route path="/step-2" element={<Step2OwnershipInfo />} />
      <Route path="/step-3" element={<Step3Financial />} />
      <Route path="/step-4" element={<Step4DocumentUpload />} />
    </Routes>
  );
}