import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import ReactGA from "react-ga4";
import { PrequalificationForm, InputField } from "./PrequalificationForm";
import {
  Section,
  TopNav,
  FundingSolutionCard,
  AccordionItem,
  LoanCalculator,
  TestimonialCarousel,
  Footer,
  ScrollDownArrow,
  ScrollingLogos,
} from "./LandingPageComponents";

const DYNAMIC_HEADLINES = ["Growth", "Inventory", "Expansion", "Payroll"];

// --- AUTHENTICATION & FORMS ---
const loginSchema = yup.object({
  email: yup
    .string()
    .email("Must be a valid email")
    .required("Email is required"),
  password: yup.string().required("Password is required"),
});

const LoginForm = ({ onSwitchToPrequal }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [apiError, setApiError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    try {
      setApiError(null);
      const user = await login(data.email, data.password);
      ReactGA.event({
        category: "User Engagement",
        action: "login",
        label: user.is_staff ? "Admin Login" : "User Login",
      });
      navigate(user.is_staff ? "/admin/dashboard" : "/dashboard");
    } catch (error) {
      setApiError("Invalid email or password. Please try again.");
    }
  };

  return (
    // MODIFIED: Changed background to a lighter, semi-transparent white for a "frosted glass" effect.
    <div className="w-full p-8 space-y-4 bg-white/40 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/50">
      {/* MODIFIED: Adjusted text color for better readability on the new lighter background. */}
      <h2 className="text-2xl font-bold text-center text-purple-600">
        Welcome Back
      </h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {apiError && (
          <p className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
            {apiError}
          </p>
        )}
        <InputField
          label="Email"
          name="email"
          type="email"
          register={register}
          error={errors.email}
        />
        <InputField
          label="Password"
          name="password"
          type="password"
          register={register}
          error={errors.password}
        />
        <motion.button
          type="submit"
          disabled={isSubmitting}
          className="w-full px-4 py-3 mt-4 font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          {isSubmitting ? "Logging in..." : "Log In"}
        </motion.button>
      </form>
      <p className="text-center text-sm text-slate-600 mt-4">
        Need to prequalify?{" "}
        <button
          type="button"
          onClick={onSwitchToPrequal}
          className="font-semibold text-purple-700 hover:underline"
        >
          Check Eligibility
        </button>
      </p>
    </div>
  );
};

const ApplicationFormArea = ({ view, setView, shake }) => {
  const formVariants = {
    hidden: {
      opacity: 0,
      x: -30,
      transition: { duration: 0.4, ease: "easeInOut" },
    },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.4, ease: "easeInOut" },
    },
    exit: {
      opacity: 0,
      x: 30,
      transition: { duration: 0.4, ease: "easeInOut" },
    },
  };

  return (
    <AnimatePresence mode="wait">
      {view === "prequal" ? (
        <motion.div
          key="prequal"
          variants={formVariants}
          initial="hidden"
          animate={
            shake
              ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.2 } }
              : "visible"
          }
          exit="exit"
        >
          <PrequalificationForm onSwitchToLogin={() => setView("login")} />
        </motion.div>
      ) : (
        <motion.div
          key="login"
          variants={formVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <LoginForm onSwitchToPrequal={() => setView("prequal")} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function LandingPage() {
  const [view, setView] = useState("prequal");
  const [dynamicHeadline, setDynamicHeadline] = useState(DYNAMIC_HEADLINES[0]);
  const [showScrollArrow, setShowScrollArrow] = useState(true);
  const [shakeForm, setShakeForm] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setDynamicHeadline(
        (prev) =>
          DYNAMIC_HEADLINES[
            (DYNAMIC_HEADLINES.indexOf(prev) + 1) % DYNAMIC_HEADLINES.length
          ]
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      // Hide arrow if user has scrolled more than 50px
      if (window.scrollY > 50) {
        showScrollArrow && setShowScrollArrow(false);
      } else {
        !showScrollArrow && setShowScrollArrow(true);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [showScrollArrow]);

  return (
    <div>
      <TopNav onShowLogin={() => setView("login")} />

      <div
        className="h-screen w-screen fixed top-0 left-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: "url('/bg.png')" }}
      />

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-x-16 px-4 sm:px-6 lg:px-8">
        {/* --- LEFT & MAIN CONTENT COLUMN --- */}
        <div className="lg:col-span-3 lg:py-8">
          {/* --- DYNAMIC HERO SECTION --- */}
          <div className="min-h-screen flex flex-col justify-center text-left relative">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-7xl font-bold text-slate-900 leading-tight"
            >
              Financing for Business
              <AnimatePresence mode="wait">
                <motion.span
                  key={dynamicHeadline}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  // This gradient will look great against the new theme.
                  className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent block"
                >
                  {dynamicHeadline}
                </motion.span>
              </AnimatePresence>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              // MODIFIED: Changed text color for readability.
              className="mt-6 text-lg text-slate-700 max-w-lg"
            >
              Your trusted partner in securing the capital your business needs
              to thrive. Apply in minutes for a fast, flexible funding solution.
            </motion.p>
            <motion.button
              onClick={() => {
                setView("prequal");
                setShakeForm(true);
                setTimeout(() => setShakeForm(false), 600);
                document
                  .getElementById("qualify-form")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-8 inline-block w-fit px-8 py-4 text-lg font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors shadow-lg"
            >
              Get Prequalified Now
            </motion.button>

            <AnimatePresence>
              {showScrollArrow && <ScrollDownArrow targetId="solutions" />}
            </AnimatePresence>
          </div>

          {/* --- FUNDING SOLUTIONS SECTION --- */}
          <div id="solutions">
            <Section>
              <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">
                Flexible Funding Tailored to You
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                <FundingSolutionCard
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01"
                      />
                    </svg>
                  }
                  title="Term Loans"
                  description="Predictable, fixed payments for large one-time investments like expansion or equipment purchases."
                />
                <FundingSolutionCard
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h5V4H4zm0 0l6 6m6-6v5h5V4h-5zm0 0l-6 6M4 15v5h5v-5H4zm0 0l6-6m6 6v5h5v-5h-5zm0 0l-6-6"
                      />
                    </svg>
                  }
                  title="Line of Credit"
                  description="Revolving access to cash for managing cash flow, inventory, or unexpected opportunities. Draw what you need."
                />
                <FundingSolutionCard
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  }
                  title="Invoice Factoring"
                  description="Turn your unpaid invoices into immediate working capital to cover expenses and fuel growth without waiting."
                />
              </div>
            </Section>
          </div>

          {/* --- 3-STEP PROCESS --- */}
          <Section>
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">
              A Simple 3-Step Process
            </h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="bg-white/40 backdrop-blur-md p-6 rounded-xl border border-white/50">
                <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-3xl font-bold mx-auto">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h4 className="mt-4 text-xl font-bold text-slate-800">
                  Prequalify Online
                </h4>
                <p className="text-md mt-2 text-slate-600">
                  Tell us about your business in minutes.
                </p>
              </div>
              <div className="bg-white/40 backdrop-blur-md p-6 rounded-xl border border-white/50">
                <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-3xl font-bold mx-auto">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h4 className="mt-4 text-xl font-bold text-slate-800">
                  Complete Application
                </h4>
                <p className="text-md mt-2 text-slate-600">
                  Provide your detailed financial and company info.
                </p>
              </div>
              <div className="bg-white/40 backdrop-blur-md p-6 rounded-xl border border-white/50">
                <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-3xl font-bold mx-auto">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h4 className="mt-4 text-xl font-bold text-slate-800">
                  Receive Funds
                </h4>
                <p className="text-md mt-2 text-slate-600">
                  Get funded in as fast as 24 hours after approval.
                </p>
              </div>
            </div>
          </Section>

          <div id="qualify-form" className="block lg:hidden py-16">
            <ApplicationFormArea
              view={view}
              setView={setView}
              shake={shakeForm}
            />
          </div>

          <Section>
            <LoanCalculator />
          </Section>

          {/* --- QUALIFICATIONS SECTION --- */}
          <div id="qualify">
            <Section>
              <div className="bg-white/40 backdrop-blur-md p-8 rounded-xl border border-white/50">
                <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">
                  <span className="bg-gradient-to-r from-teal-400 to-sky-500 bg-clip-text text-transparent">
                    Do I Qualify? Basic Requirements
                  </span>
                </h2>
                <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                  <div className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-green-400 mr-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-slate-700">
                      6+ Months in Business
                    </span>
                  </div>
                  <div className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-green-400 mr-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-slate-700">
                      $100,000+ Annual Revenue
                    </span>
                  </div>
                  <div className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-green-400 mr-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-slate-700">600+ FICO Score</span>
                  </div>
                  <div className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-green-400 mr-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-slate-700">U.S. Based Business</span>
                  </div>
                </div>
                <p className="text-center text-slate-500 mt-6 text-sm">
                  Meeting these minimums does not guarantee funding. Other
                  factors apply.
                </p>
              </div>
            </Section>
          </div>

          {/* --- TESTIMONIALS SECTION --- */}
          <TestimonialCarousel />
          <ScrollingLogos />

          {/* --- FAQ SECTION --- */}
          <div id="faq">
            <Section>
              {/* MODIFIED: Changed text color for readability. */}
              <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">
                Frequently Asked Questions
              </h2>
              <div className="max-w-3xl mx-auto">
                {/* NOTE: You will need to update the AccordionItem component to use dark text on a light/transparent background as well. */}
                <AccordionItem
                  question="Will checking my eligibility affect my credit score?"
                  answer="No. Our pre-qualification process uses a soft credit inquiry, which does not impact your credit score. A hard inquiry is only performed if you choose to proceed with a full application after receiving an offer."
                />
                <AccordionItem
                  question="How long does the entire process take?"
                  answer="You can pre-qualify in minutes. After you complete the full application and submit the required documents, you can receive a final decision in as little as 24 hours. Funding can occur on the same day as approval."
                />
                <AccordionItem
                  question="What documents are needed for a full application?"
                  answer="Typically, we require your last 6 months of business bank statements. Depending on the loan amount and type, we may request additional financials like tax returns or profit & loss statements."
                />
                <AccordionItem
                  question="How is LendAPI different from a traditional bank?"
                  answer="Speed and flexibility. Our application is entirely online and powered by smart technology, allowing for much faster decisions than banks. We also have a wider range of qualifications and can often fund businesses that traditional institutions may overlook."
                />
                <AccordionItem
                  question="Is my financial data secure?"
                  answer="Absolutely. We use bank-level 256-bit encryption to secure all data transmitted and stored in our systems. Your privacy and security are our top priority."
                />
              </div>
            </Section>
          </div>
        </div>

        <div className="hidden lg:block lg:col-span-2">
          <div className="sticky top-24 h-[calc(100vh-6rem)] flex items-center">
            <div className="w-full">
              <ApplicationFormArea
                view={view}
                setView={setView}
                shake={shakeForm}
              />
            </div>
          </div>
        </div>

        <div id="contact" className="lg:col-span-5">
          <Footer />
        </div>
      </div>
    </div>
  );
}
