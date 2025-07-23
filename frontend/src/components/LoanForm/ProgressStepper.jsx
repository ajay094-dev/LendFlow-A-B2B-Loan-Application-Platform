import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";


const steps = [
  { label: "Funding Info", path: "/loan/step-1" },
  { label: "Company Info", path: "/loan/step-2" },
  { label: "Financials", path: "/loan/step-3" },
  { label: "Ownership", path: "/loan/step-4" },
  { label: "Documents", path: "/loan/step-5" },
];


export default function ProgressStepper() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentStepIndex = steps.findIndex(step => location.pathname.startsWith(step.path));

  return (
    <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg mb-8">
      {steps.map((step, index) => {
        const isCompleted = currentStepIndex > index;
        const isCurrent = currentStepIndex === index;

        return (
          <div
            key={step.path}
            onClick={() => navigate(step.path)}
            className="cursor-pointer text-center"
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 font-bold ${
                isCurrent ? "bg-green-600 text-white" : isCompleted ? "bg-green-200 text-green-700" : "bg-gray-200 text-gray-500"
              }`}
            >
              {isCompleted ? '✔' : index + 1}
            </div>
            <span
              className={`text-xs font-semibold ${
                isCurrent ? "text-green-700" : isCompleted ? "text-gray-600" : "text-gray-400"
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}