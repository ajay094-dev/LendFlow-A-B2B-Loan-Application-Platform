import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Confetti from "react-confetti";

const useWindowSize = () => {
  const [size, setSize] = useState([0, 0]);
  useEffect(() => {
    const updateSize = () => {
      setSize([window.innerWidth, window.innerHeight]);
    };
    window.addEventListener("resize", updateSize);
    updateSize();
    return () => window.removeEventListener("resize", updateSize);
  }, []);
  return size;
};

export default function SubmissionSuccessPage() {
  const [width, height] = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      {showConfetti && (
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={300}
        />
      )}

      <motion.div
        className="w-full max-w-lg p-8 md:p-12 space-y-6 text-center bg-white rounded-2xl shadow-xl border border-slate-200"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="flex justify-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <svg
              className="w-12 h-12 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
          </div>
        </motion.div>

        <motion.h2
          variants={itemVariants}
          className="text-3xl font-bold text-slate-800"
        >
          Application Submitted!
        </motion.h2>

        <motion.p variants={itemVariants} className="text-slate-600">
          Thank you for trusting LendAPI. We have received your application and
          our team is already on it.
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="pt-6 mt-4 border-t border-slate-200 text-left space-y-4"
        >
          <h3 className="font-semibold text-slate-700 text-center">
            What Happens Next?
          </h3>
          <ol className="relative border-l border-slate-200 ml-4">
            <li className="mb-6 ml-6">
              <span className="absolute flex items-center justify-center w-6 h-6 bg-green-200 rounded-full -left-3 ring-8 ring-white">
                ✅
              </span>
              <h4 className="font-semibold text-slate-800">
                Application Received
              </h4>
              <p className="text-sm text-slate-500">
                We'll verify your information is complete.
              </p>
            </li>
            <li className="mb-6 ml-6">
              <span className="absolute flex items-center justify-center w-6 h-6 bg-purple-100 rounded-full -left-3 ring-8 ring-white">
                ⏳
              </span>
              <h4 className="font-semibold text-slate-800">
                Underwriting Review
              </h4>
              <p className="text-sm text-slate-500">
                Our team will perform a detailed review. Expect an update within
                24 hours.
              </p>
            </li>
            <li className="ml-6">
              <span className="absolute flex items-center justify-center w-6 h-6 bg-purple-100 rounded-full -left-3 ring-8 ring-white">
                🚀
              </span>
              <h4 className="font-semibold text-slate-800">
                Decision & Funding
              </h4>
              <p className="text-sm text-slate-500">
                Upon approval, funds can be available in as fast as one business
                day.
              </p>
            </li>
          </ol>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Link
            to="/dashboard"
            className="inline-block w-full px-6 py-3 mt-4 font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
          >
            Go to Your Dashboard
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
