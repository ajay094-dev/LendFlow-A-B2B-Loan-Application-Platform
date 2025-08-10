import { useState, useEffect, useCallback, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useTransform,
  useScroll,
} from "framer-motion";

export const Section = ({ children, className = "" }) => (
  <motion.section
    className={`py-20 ${className}`}
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 0.6 }}
  >
    <div>{children}</div>
  </motion.section>
);

export const TopNav = ({ onShowLogin }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "pt-2" : ""
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center transition-all duration-300 ${
          isScrolled
            ? "bg-white/60 backdrop-blur-lg shadow-lg rounded-xl py-4"
            : "bg-transparent py-6"
        }`}
      >
        <div className="flex items-center space-x-2">
          <img src="/lendapi_logo.jpeg" alt="LendAPI Logo" className="h-8" />
          <span
            className={`text-2xl font-bold transition-colors text-slate-800`}
          >
            LendAPI
          </span>
        </div>
        <div className="hidden md:flex space-x-8">
          <a
            href="#solutions"
            className={`font-semibold transition-colors ${
              isScrolled
                ? "text-slate-600 hover:text-purple-600"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            Solutions
          </a>
          <a
            href="#qualify"
            className={`font-semibold transition-colors ${
              isScrolled
                ? "text-slate-600 hover:text-purple-600"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            Qualify
          </a>
          <a
            href="#faq"
            className={`font-semibold transition-colors ${
              isScrolled
                ? "text-slate-600 hover:text-purple-600"
                : "text-slate-700 hover:text-slate-900"
            }`}
          >
            FAQ
          </a>
        </div>
        <motion.button
          type="button"
          onClick={onShowLogin}
          className={`px-5 py-2 border-2 rounded-md font-bold transition-all ${
            isScrolled
              ? "border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white"
              : "border-slate-800 text-slate-800 hover:bg-slate-800 hover:text-white"
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Login
        </motion.button>
      </div>
    </nav>
  );
};

export const FundingSolutionCard = ({ icon, title, description }) => (
  <div className="bg-white/40 backdrop-blur-md p-6 rounded-xl border border-white/50 text-center">
    <div className="w-16 h-16 mx-auto bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
      {icon}
    </div>
    <h4 className="text-xl font-bold text-slate-800">{title}</h4>
    <p className="mt-2 text-slate-600">{description}</p>
  </div>
);

export const AccordionItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-300/70">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left py-4"
      >
        <span className="font-semibold text-lg text-slate-800">{question}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          className="text-purple-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-slate-600">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const LoanCalculator = () => {
  const [amount, setAmount] = useState(50000);
  const [term, setTerm] = useState(12);
  const estimatedPayment = ((amount / term) * 1.1).toFixed(2);

  return (
    <div className="bg-white/40 backdrop-blur-md p-8 rounded-xl border border-white/50 text-slate-800 max-w-2xl mx-auto">
      <h3 className="text-2xl font-bold text-center mb-6">
        Estimate Your Funding
      </h3>
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="amount" className="font-semibold">
              Loan Amount
            </label>
            <span className="text-xl font-bold text-purple-600">
              ${new Intl.NumberFormat().format(amount)}
            </span>
          </div>
          <input
            type="range"
            id="amount"
            min="10000"
            max="500000"
            step="5000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
        </div>
        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="term" className="font-semibold">
              Repayment Term
            </label>
            <span className="text-xl font-bold text-purple-600">
              {term} Months
            </span>
          </div>
          <input
            type="range"
            id="term"
            min="6"
            max="36"
            step="1"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="w-full h-2 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
        </div>
      </div>
      <div className="mt-8 pt-6 border-t border-slate-300/70 text-center">
        <p className="text-slate-600">Estimated Monthly Payment</p>
        <p className="text-4xl font-bold text-slate-900 mt-2">
          ${new Intl.NumberFormat().format(estimatedPayment)}
        </p>
        <p className="text-md text-amber-700 mt-4 font-semibold">
          This is a hypothetical estimate and is not an offer of credit.
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Actual rates, fees, and payments will vary based on your full
          application, creditworthiness, and underwriting. Final terms will be
          detailed in your loan agreement.
        </p>
      </div>
    </div>
  );
};

export const TestimonialCard = ({
  quote,
  name,
  company,
  image,
  amount,
  isActive,
}) => (
  <motion.div
    className="w-full bg-white/40 backdrop-blur-md p-6 rounded-xl border border-white/50"
    animate={{
      scale: isActive ? 1 : 0.85,
      opacity: isActive ? 1 : 0.7,
    }}
    transition={{ type: "spring", stiffness: 200, damping: 25 }}
  >
    <p className="text-slate-700 italic">"{quote}"</p>
    <div className="flex items-center mt-4">
      <img
        src={image}
        alt={`Headshot of ${name}, ${company}`}
        className="w-12 h-12 rounded-full object-cover bg-gray-300"
        loading="lazy"
      />
      <div className="ml-4">
        <p className="font-bold text-slate-800">{name}</p>
        <p className="text-sm text-slate-500">{company}</p>
      </div>
      <div className="ml-auto text-right">
        <p className="text-sm text-slate-500">Funded</p>
        <p className="font-bold text-green-600">{amount}</p>
      </div>
    </div>
  </motion.div>
);

export const TestimonialCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(1);

  const testimonials = [
    {
      quote:
        "LendAPI provided the capital we needed to scale our inventory, and the process was unbelievably fast.",
      name: "Jane Doe",
      company: "Founder, Innovate Co.",
      image: "https://i.pravatar.cc/150?u=jane_doe",
      amount: "$250,000",
    },
    {
      quote:
        "We secured funding in 48 hours. The team at LendAPI was responsive and helpful throughout.",
      name: "John Smith",
      company: "CEO, Tech Solutions Ltd.",
      image: "https://i.pravatar.cc/150?u=john_smith",
      amount: "$1.2M",
    },
    {
      quote:
        "Thanks to LendAPI, we could open our second location without delay. Super easy process!",
      name: "Sara Lee",
      company: "Owner, Lee’s Deli",
      image: "https://i.pravatar.cc/150?u=sara_lee",
      amount: "$100,000",
    },
    {
      quote:
        "Our seasonal business needed quick cash flow support — LendAPI delivered right on time.",
      name: "Carlos Ramirez",
      company: "Founder, GreenScape",
      image: "https://i.pravatar.cc/150?u=carlos_ramirez",
      amount: "$80,000",
    },
    {
      quote:
        "What stood out was the transparency and the speed. Highly recommend LendAPI for SMBs.",
      name: "Emily Chen",
      company: "COO, ByteSpark",
      image: "https://i.pravatar.cc/150?u=emily_chen",
      amount: "$300,000",
    },
  ];
  const carouselRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const element = carouselRef.current;
    if (!element) return;

    const resizeObserver = new ResizeObserver(() => {
      setContainerWidth(element.offsetWidth);
    });

    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prevIndex) =>
      prevIndex === 0 ? testimonials.length - 1 : prevIndex - 1
    );
  }, [testimonials.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prevIndex) =>
      prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
    );
  }, [testimonials.length]);

  useEffect(() => {
    const autoplay = setInterval(goNext, 5000);
    return () => clearInterval(autoplay);
  }, [goNext]);
  const cardWidth = 350;
  const cardMargin = 24;
  const cardPlusMargin = cardWidth + cardMargin;
  const xOffset =
    containerWidth / 2 - cardWidth / 2 - activeIndex * cardPlusMargin;

  return (
    <Section>
      <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">
        Trusted by Businesses Like Yours
      </h2>

      <div
        ref={carouselRef}
        className="relative w-full max-w-3xl mx-auto h-[250px] overflow-hidden"
      >
        <motion.div
          className="absolute top-0 left-0 h-full flex items-center"
          animate={{ x: xOffset }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
        >
          {testimonials.map((testimonial, i) => (
            <div key={i} className="w-[350px] mx-3 flex-shrink-0">
              <TestimonialCard {...testimonial} isActive={i === activeIndex} />
            </div>
          ))}
        </motion.div>
      </div>

      <div className="flex justify-center items-center gap-8 mt-6">
        <button
          onClick={goPrev}
          className="bg-white/50 text-slate-700 p-3 rounded-full hover:bg-white/80 transition-colors shadow-md"
          aria-label="Previous testimonial"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                i === activeIndex
                  ? "bg-purple-600 scale-125"
                  : "bg-slate-300 hover:bg-slate-400"
              }`}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          className="bg-white/50 text-slate-700 p-3 rounded-full hover:bg-white/80 transition-colors shadow-md"
          aria-label="Next testimonial"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </Section>
  );
};

export const Footer = () => (
  <footer className="bg-slate-100 text-slate-600 text-sm py-12 border-t border-slate-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h5 className="font-bold text-slate-800 mb-2">LendAPI</h5>
          <p>
            Your trusted partner in securing the capital your business needs to
            thrive.
          </p>
        </div>
        <div>
          <h5 className="font-bold text-slate-800 mb-2">Navigation</h5>
          <ul className="space-y-2">
            <li>
              <a href="#solutions" className="hover:text-slate-900">
                Solutions
              </a>
            </li>
            <li>
              <a href="#qualify-form" className="hover:text-slate-900">
                Qualify
              </a>
            </li>
            <li>
              <a href="#faq" className="hover:text-slate-900">
                FAQ
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-slate-800 mb-2">Legal</h5>
          <ul className="space-y-2">
            <li>
              <a href="/privacy-policy" className="hover:text-slate-900">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="/terms-of-service" className="hover:text-slate-900">
                Terms of Service
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-slate-800 mb-2">Security</h5>
          <p>Your data is protected with bank-level 256-bit encryption.</p>
        </div>
      </div>
      <div className="mt-10 pt-8 border-t border-slate-200/80 text-center text-xs">
        <p className="mb-2">
          Copyright © {new Date().getFullYear()} LendAPI. All Rights Reserved.
        </p>
        <p className="max-w-4xl mx-auto text-slate-500">
          IMPORTANT: Loans made or arranged pursuant to a California Financing
          Law license #60DBO-XXXXX. LendAPI is a broker/lender for commercial
          purposes only. All offers are subject to final underwriting and
          approval.
        </p>
      </div>
    </div>
  </footer>
);

export const ScrollDownArrow = ({ targetId }) => {
  const handleScroll = () => {
    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="absolute bottom-10 left-1/2 -translate-x-1/2"
    >
      <button
        onClick={handleScroll}
        className="p-2 group"
        aria-label="Scroll to next section"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg
            className="w-8 h-8 text-slate-500/70 group-hover:text-slate-800 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </motion.div>
      </button>
    </motion.div>
  );
};

const LOGOS = [
  { src: "/logos/creditmountain_logo.jpeg", alt: "creditmountain" },
  { src: "/logos/fletchapi_logo.jpeg", alt: "fletchapi" },
  { src: "/logos/gowalnut_logo.jpeg", alt: "gowalnut" },
  { src: "/logos/innova_solutions_logo.jpeg", alt: "innova_solutions" },
  { src: "/logos/StellarFi_logo.png", alt: "StellarFi" },
  { src: "/logos/gestalt_logo.jpeg", alt: "gestalt" },
  { src: "/logos/openledgerhq_logo.jpeg", alt: "openledgerhq" },
];

export const ScrollingLogos = () => {
  return (
    <section className="py-16 md:py-24 border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
          Powering Growth For Companies Across The Nation
        </h2>
        <p className="text-center text-slate-600 mb-12">
          From innovative startups to established industry leaders.
        </p>

        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)]">
          <div className="flex w-max animate-marquee">
            {[...LOGOS, ...LOGOS].map((logo, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-40 h-28 flex items-center justify-center mx-8"
              >
                <img
                  src={logo.src}
                  alt={logo.alt}
                  className="max-h-20 w-auto object-contain"
                  aria-hidden={index >= LOGOS.length}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export const StatBox = ({ value, label, className }) => (
  <div
    className={`bg-white/50 backdrop-blur-lg rounded-2xl shadow-xl p-5 border border-white/60 text-center w-52 ${className}`}
  >
    <p className="text-4xl font-bold text-purple-600">{value}</p>
    <p className="text-sm font-semibold text-slate-700 mt-1">{label}</p>
  </div>
);

export const FloatingCredibilityStats = () => {
  const { scrollYProgress } = useScroll();

  const opacity = useTransform(
    scrollYProgress,
    [0.01, 0.05, 0.85, 0.95],
    [0, 1, 1, 0]
  );
  // Box 1: Floats from bottom-left towards the center
  const y1 = useTransform(scrollYProgress, [0.0, 0.3], ["100vh", "-20vh"]);
  const x1 = useTransform(scrollYProgress, [0.0, 0.7], ["-10vw", "25vw"]);

  // Box 2: Floats from bottom-right, moving faster
  const y2 = useTransform(scrollYProgress, [0.02, 0.7], ["120vh", "-50vh"]);
  const x2 = useTransform(scrollYProgress, [0.02, 0.7], ["100vw", "50vw"]);

  // Box 3: Floats up from the bottom, more slowly
  const y3 = useTransform(scrollYProgress, [0.0, 0.8], ["110vh", "0vh"]);
  const x3 = useTransform(scrollYProgress, [0.0, 0.8], ["-20vw", "10vw"]);

  return (
    <div className="hidden lg:block">
      <motion.div
        className="fixed top-0 left-0 z-0"
        style={{ y: y1, x: x1, opacity }}
      >
        <StatBox value="$30M+" label="Funded Last Year" />
      </motion.div>
      <motion.div
        className="fixed top-0 left-0 z-0"
        style={{ y: y2, x: x2, opacity }}
      >
        <StatBox value="300+" label="Businesses Served" />
      </motion.div>
      <motion.div
        className="fixed top-0 left-0 z-0"
        style={{ y: y3, x: x3, opacity }}
      >
        <StatBox value="<24hrs" label="Fastest Funding" />
      </motion.div>
    </div>
  );
};
