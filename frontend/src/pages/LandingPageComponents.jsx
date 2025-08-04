import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';

export const Section = ({ children, className = '' }) => (
    // Removed max-w class to let it fill the parent grid column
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

export const BenefitCard = ({ title, description }) => (
  <div className="bg-slate-300 p-6 rounded-xl shadow-lg text-center">
    <h3 className="text-xl font-bold text-neutral-dark">{title}</h3>
    <p className="mt-2 text-neutral-medium">{description}</p>
  </div>
);

export const LearnSection = () => (
    <Section>
        <h2 className="text-3xl font-bold text-center text-purple-400">Learn About Our Funding Options</h2>
        <div className="grid md:grid-cols-2 gap-8 mt-12">
            <div className="bg-slate-300 p-8 rounded-lg shadow-lg border">
                <h3 className="text-xl font-bold text-neutral-dark">Working Capital Loans</h3>
                <p className="mt-2 text-neutral-medium">Access flexible funds to manage your day-to-day business operations.</p>
            </div>
            <div className="bg-slate-300 p-8 rounded-lg shadow-lg border">
                <h3 className="text-xl font-bold text-neutral-dark">Equipment Financing</h3>
                <p className="mt-2 text-neutral-medium">Acquire the new or used equipment your business needs to grow.</p>
            </div>
        </div>
    </Section>
);

export const FaqItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-gray-500">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-4 text-left font-semibold text-gray-200 hover:text-purple-300">
                <span>{question}</span>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>▼</motion.span>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <p className="pb-4 text-gray-300">{answer}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export const HelpSection = () => (
    <Section>
        <h2 className="text-3xl font-bold text-center text-purple-400">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto mt-8">
            <FaqItem question="Will this affect my credit score?" answer="No, our pre-qualification uses a soft credit pull which does not impact your credit score." />
            <FaqItem question="How long does the process take?" answer="The online application takes about 15 minutes. After submission, a funding specialist will typically contact you within one business day." />
        </div>
    </Section>
);

export const Footer = () => (
    <footer className="bg-neutral-dark text-white -mx-4 sm:-mx-6 lg:-mx-8">
        <div className="max-w-7xl mx-auto py-16 px-4 text-center">
            <div className="flex justify-center space-x-6 mt-8">
               <p className="text-3xl font-bold text-white mb-4">Contact Us: 800-200-5678</p>
            </div>
            <div className="flex justify-center space-x-6 mt-8">
                <Link to="/terms" className="hover:text-white text-neutral-medium">Terms</Link>
                <Link to="/privacy" className="hover:text-white text-neutral-medium">Privacy</Link>
            </div>
             <p className="mt-8 text-sm text-neutral-medium">&copy; {new Date().getFullYear()} LendAPI. All Rights Reserved.</p>
            <p className="text-sm text-neutral-medium">Powered by LendAPI</p>

        </div>
    </footer>
);
