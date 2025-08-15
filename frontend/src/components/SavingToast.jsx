import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useState } from "react";

export default function SavingToast({ status }) {
  const [isVisible, setIsVisible] = useState(false);
  let message = null;

  if (status === "saving") message = "Saving...";
  else if (status === "saved") message = "All changes saved ✔️";
  else if (status === "error") message = "Autosave failed ⚠️";

  useEffect(() => {
    if (status === "saving" || status === "error") {
      setIsVisible(true);
    }

    if (status === "saved") {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 2000);

      return () => clearTimeout(timer);
    }

    if (status === "idle") {
      setIsVisible(false);
    }
  }, [status]);
  return (
    <AnimatePresence>
      {isVisible && message && (
        <motion.div
          key={status}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="fixed top-20 right-4 bg-yellow-100 text-black px-4 py-2 rounded shadow-md text-sm z-50"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}