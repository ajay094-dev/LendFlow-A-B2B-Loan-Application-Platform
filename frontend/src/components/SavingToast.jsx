import { AnimatePresence, motion } from "framer-motion";

export default function SavingToast({ status }) {
  let message = null;

  if (status === "saving") message = "Saving...";
  else if (status === "saved") message = "All changes saved ✔️";
  else if (status === "error") message = "Autosave failed ⚠️";

  return (
    <AnimatePresence>
      {status !== "idle" && message && (
        <motion.div
          key={status}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="fixed top-20 right-4 bg-yellow-100 text-black px-4 py-2 rounded shadow-md text-sm z-50"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}