import React from 'react';
import { motion , AnimatePresence } from 'framer-motion';
import { PrequalificationForm } from './PrequalificationForm';
import { useEffect, useState } from 'react';
import { Section, BenefitCard, LearnSection, HelpSection, Footer } from './LandingPageComponents';
import { useAuth } from '../context/AuthContext';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { InputField } from './PrequalificationForm';
import ReactGA from 'react-ga4';

const TopNav = ({ onLoginClick }) => {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/80 backdrop-blur-md shadow-md py-4' : 'bg-transparent py-6'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <img src="/lendapi_logo.jpeg" alt="LendAPI Logo" className="h-8" />
                    <span className={`text-2xl font-bold transition-colors ${isScrolled ? 'text-neutral-dark' : 'text-white'}`}>LendAPI</span>
                </div>
                <div className="hidden md:flex space-x-8">
                    <a href="#learn" className={`font-semibold transition-colors ${isScrolled ? 'text-neutral-medium hover:text-brand-blue' : 'text-gray-200 hover:text-white'}`}>Learn</a>
                    <a href="#help" className={`font-semibold transition-colors ${isScrolled ? 'text-neutral-medium hover:text-brand-blue' : 'text-gray-200 hover:text-white'}`}>Help</a>
                    <a href="#contact" className={`font-semibold transition-colors ${isScrolled ? 'text-neutral-medium hover:text-brand-blue' : 'text-gray-200 hover:text-white'}`}>Contact</a>
                </div>
                <motion.button 
                    type="button" 
                    onClick={onLoginClick} 
                    className={`px-5 py-2 border-2 rounded-md font-bold transition-all ${isScrolled ? 'border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white' : 'border-white text-white hover:bg-white hover:text-neutral-dark'}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    Login
                </motion.button>
            </div>
        </nav>
    );
};

const loginSchema = yup.object({
    email: yup.string().email('Must be a valid email').required('Email is required'),
    password: yup.string().required('Password is required'),
});

const LoginForm = ({ onSwitchToPrequal }) => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [apiError, setApiError] = useState(null);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: yupResolver(loginSchema),
    });

    const onSubmit = async (data) => {
        try {
            setApiError(null);
            const user = await login(data.email, data.password);
            ReactGA.event({
                category: 'User Engagement',
                action: 'login',
                label: user.is_staff ? 'Admin Login' : 'User Login',
            });

            if (user.is_staff) {
                navigate('/admin/dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (error) {
            setApiError('Invalid email or password. Please try again.');
        }
    };

    return (
        <div className="w-full p-8 space-y-4 bg-white/20 backdrop-blur-xl rounded-2xl shadow-2xl">
            <h2 className="text-2xl font-bold text-center text-white">Welcome Back</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {apiError && <p className="p-3 text-sm text-red-700 bg-red-100 rounded-md">{apiError}</p>}
                <InputField label="Email" name="email" type="email" register={register} error={errors.email} />
                <InputField label="Password" name="password" type="password" register={register} error={errors.password} />
                <motion.button type="submit" disabled={isSubmitting} className="w-full px-4 py-3 mt-4 font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                    {isSubmitting ? 'Logging in...' : 'Log In'}
                </motion.button>
            </form>
            <p className="text-center text-sm text-gray-200 mt-4">
                Need to prequalify?{' '}
                <button type="button" onClick={onSwitchToPrequal} className="font-semibold text-purple-300 hover:underline">
                    Check Eligibility
                </button>
            </p>
        </div>
    );
};

export default function LandingPage() {
    const [view, setView] = useState('prequal');

    const formVariants = {
        hidden: { opacity: 0, x: -30, transition: { duration: 0.4, ease: 'easeInOut' } },
        visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: 'easeInOut' } },
        exit: { opacity: 0, x: 30, transition: { duration: 0.4, ease: 'easeInOut' } },
    };
    
    return (
        <div>
            <TopNav onLoginClick={() => setView('login')} />

            {/* Fixed background remains */}
            <div className="h-screen w-screen fixed top-0 left-0 -z-10 bg-cover bg-center" style={{ backgroundImage: "url('/bgLendAPI.jpeg')" }}>
                <div className="absolute inset-0 bg-black opacity-40"></div>
                <div className="absolute inset-0 backdrop-blur-sm"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-x-16 px-4 sm:px-6 lg:px-8">
                
                <div className="lg:col-span-3 lg:py-8">
                    {/* Hero Text Content */}
                    <div className="min-h-screen flex flex-col justify-center text-left">
                        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.0 }} className="text-5xl md:text-7xl font-bold text-white leading-tight">
                            Business to Business Financing
                        </motion.h1>
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="mt-6 text-lg text-gray-200 max-w-lg">
                            Your trusted partner in securing the capital your business needs to thrive. Apply in minutes for a fast, flexible funding solution.
                        </motion.p>
                    </div>

                    <Section className="bg-neutral-light">
                        <h2 className="text-3xl font-bold text-center text-purple-400">The Funding You Need, The Speed You Want</h2>
                        <div className="grid md:grid-cols-3 gap-8 mt-12">
                            <BenefitCard title="Loans up to $5M" description="Flexible funding options to meet your specific business needs." />
                            <BenefitCard title="Fast Approvals" description="Get capital often within 24 hours." />
                            <BenefitCard title="Expert Support" description="Dedicated AI loan assistant support." />
                        </div>
                    </Section>

                    <Section>
                        <h2 className="text-3xl font-bold text-center text-purple-400 mb-12">A Simple 3-Step Process</h2>
                        <div className="grid md:grid-cols-3 gap-8 text-center">
                           <div className="bg-slate-300 p-6 rounded-lg shadow-lg">
                        <div className="w-24 h-24 rounded-full bg-brand-blue-light text-brand-blue flex items-center justify-center text-3xl font-bold mx-auto">1</div>
                        <h4 className="mt-4 text-xl font-bold">Prequalify Online</h4>
                        <p className="text-md mt-2 text-neutral-medium">Tell us about your business in minutes.</p>
                    </div>
                    <div className="bg-slate-300 p-6 rounded-lg shadow-lg">
                        <div className="w-24 h-24 rounded-full bg-brand-blue-light text-brand-blue flex items-center justify-center text-3xl font-bold mx-auto">2</div>
                        <h4 className="mt-4 text-xl font-bold">Complete Application</h4>
                        <p className="text-md mt-2 text-neutral-medium">Provide your detailed financial and company info.</p>
                    </div>
                     <div className="bg-slate-300 p-6 rounded-lg shadow-lg">
                        <div className="w-24 h-24 rounded-full bg-brand-blue-light text-brand-blue flex items-center justify-center text-3xl font-bold mx-auto">3</div>
                        <h4 className="mt-4 text-xl font-bold">Receive Funds</h4>
                        <p className="text-md mt-2 text-neutral-medium">Get funded in as fast as 24 hours after approval.</p>
                    </div>
                        </div>
                    </Section>
                    
                    <div id="learn">
                        <LearnSection />
                    </div>
                    <div id="help">
                        <HelpSection />
                    </div>
                    
                </div>

                {/* --- RIGHT (STICKY) COLUMN --- */}
                <div className="hidden lg:block lg:col-span-2">
                    <div className="sticky top-24 h-[calc(100vh-6rem)] flex items-center">
                        <div className="w-full">
                            <AnimatePresence mode="wait">
                                {view === 'prequal' ? (
                                    <motion.div key="prequal" variants={formVariants} initial="hidden" animate="visible" exit="exit">
                                        <PrequalificationForm onSwitchToLogin={() => setView('login')} />
                                    </motion.div>
                                ) : (
                                    <motion.div key="login" variants={formVariants} initial="hidden" animate="visible" exit="exit">
                                        <LoginForm onSwitchToPrequal={() => setView('prequal')} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
                <div id="contact" className='lg:col-span-5'>
                        <Footer />
                    </div>
            </div>
        </div>
    );
}
