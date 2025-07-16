import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const steps = [
  { label: "Business Details", path: "/loan/step-1" },
  { label: "Ownership Info", path: "/loan/step-2" },
  { label: "Financial Info", path: "/loan/step-3" },
  { label: "Documents", path: "/loan/step-4" },
];

export default function ProgressStepper({ currentStep }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isCurrent = (stepPath) => location.pathname === stepPath;

  return (
    <div className="flex justify-center mt-6 mb-4 space-x-4 text-sm font-medium">
      {steps.map((step, index) => (
        <div
          key={step.path}
          onClick={() => navigate(step.path)}
          className={`cursor-pointer relative flex flex-col items-center px-3 py-2 rounded ${
            isCurrent(step.path)
              ? "text-blue-600 font-semibold"
              : "text-gray-500"
          }`}
        >
          <span>{`Step ${index + 1}`}</span>
          <span>{step.label}</span>

          {isCurrent(step.path) && (
            <motion.div
              layoutId="stepper-highlight"
              className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full"
            />
          )}
        </div>
      ))}
    </div>
  );
}