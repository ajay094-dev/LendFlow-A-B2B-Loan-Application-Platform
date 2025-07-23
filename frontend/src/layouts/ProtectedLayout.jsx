import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

// Header Component
const Header = () => {
    // Styling for active navigation links
    const navLinkClasses = ({ isActive }) =>
        `px-4 py-2 font-semibold transition-colors rounded-md ${
            isActive ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-100'
        }`;

    return (
        <header className="bg-white shadow-md w-full p-4 flex justify-between items-center">
            {/* Left Corner: Company Logo */}
            <div className="flex-1">
                <span className="text-xl font-bold text-gray-800">
                    <img src='/LendAPI_logo.png' alt="LendAPI Logo" className="h-8" />
                </span>
            </div>

            {/* Middle: Application View Link */}
            <nav className="flex-1 flex justify-center">
                <NavLink to="/loan/step-1" className={navLinkClasses}>
                    Application
                </NavLink>
            </nav>

            {/* Right Side: Dashboard & My Account */}
            <div className="flex-1 flex justify-end items-center space-x-6">
                <NavLink to="/dashboard" className="text-gray-600 font-semibold hover:text-green-700">
                    Dashboard
                </NavLink>
                <button className="text-gray-600 font-semibold hover:text-green-700">
                    My Account
                </button>
            </div>
        </header>
    );
};



export default function ProtectedLayout() {
    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <Header />
            <main className="flex-1 p-8 overflow-y-auto">
                <Outlet /> {/* This is where the page content will be rendered */}
            </main>
        </div>
    );
}