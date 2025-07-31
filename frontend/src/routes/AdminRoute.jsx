import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute() {
    const { isAuthenticated, user, isLoading } = useAuth();

    if (isLoading) {
        return <div>Loading...</div>;
    }

    // Check if user is authenticated AND is a staff member
    if (isAuthenticated && user.is_staff) {
        return <Outlet />; // Render the admin pages
    }

    // Redirect to the regular user dashboard or login if not an admin
    return <Navigate to="/dashboard" />;
}