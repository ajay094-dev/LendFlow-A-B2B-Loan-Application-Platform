import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminHeader = () => {
    const { logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const navLinkClasses = ({ isActive }) =>
        `px-4 py-2 font-semibold transition-colors rounded-md ${
            isActive ? 'bg-gray-200 text-gray-800' : 'text-gray-600 hover:bg-gray-100'
        }`;

    return (
        <header className="bg-white shadow-md w-full p-4 flex justify-between items-center">
            {/* Left Side: Company Logo & Title */}
            <div className="flex items-center space-x-2">
                 <div className="flex items-center space-x-2">
                    <img src="/lendapi_logo.jpeg" alt="LendAPI Logo" className="h-8" />
                    <span className={`text-2xl font-bold transition-colors`}>LendAPI</span>
                </div>
                 <span className="text-lg font-semibold text-gray-500">Admin Portal</span>
                </div>

            <div className="absolute left-1/2 transform -translate-x-1/2">
                            <NavLink to="/admin/dashboard" className={navLinkClasses}>
                            Applications
                            </NavLink>
                        </div>

            {/* Right Side: Dashboard & My Account */}
            <div className="flex-1 flex justify-end items-center space-x-6">
                <NavLink to="/admin/dashboard" className="text-gray-600 font-semibold hover:text-purple-700">
                    User Dashboard
                </NavLink>
                
                {/* My Account Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="text-gray-600 font-semibold hover:text-purple-700"
                    >
                        My Account
                    </button>
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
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
            </div>
        </header>
    );
};


export default function AdminLayout() {
    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <AdminHeader />
            <main className="flex-1 p-8 overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
}