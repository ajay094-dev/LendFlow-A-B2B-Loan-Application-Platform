import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const Header = () => {
    const { logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false); // State for the dropdown

    const navLinkClasses = ({ isActive }) =>
        `px-4 py-2 font-semibold transition-colors rounded-md ${
            isActive ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-100'
        }`;

    return (
        <header className="bg-white shadow-md w-full p-4 flex justify-between items-center">
            {/* Left Corner */}
            <div className="flex items-center space-x-2">
                    <img src="/lendapi_logo.jpeg" alt="LendAPI Logo" className="h-8" />
                    <span className={`text-2xl font-bold transition-colors`}>LendAPI</span>
                </div>

            {/* Middle */}
            <div className="absolute left-1/2 transform -translate-x-1/2">
                <NavLink to="/loan/step-1" className={navLinkClasses}>
                Application
                </NavLink>
            </div>


            {/* Right Side */}
            <div className="flex-1 flex justify-end items-center space-x-6">
                <NavLink to="/dashboard" className="text-gray-600 font-semibold hover:text-purple-700">
                    Dashboard
                </NavLink>

                {/* --- THIS IS THE NEW DROPDOWN --- */}
                <div className="relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="text-gray-600 font-semibold hover:text-purple-700"
                    >
                        My Account
                    </button>
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
                            <NavLink
                                to="/profile" // Link to a future profile page
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                onClick={() => setIsDropdownOpen(false)}
                            >
                                Profile
                            </NavLink>
                            <button
                                onClick={() => {
                                    logout();
                                    setIsDropdownOpen(false);
                                }}
                                className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
                {/* ---------------------------------- */}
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