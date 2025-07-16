import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
    const { isAuthenticated, isLoading } = useAuth();

    // Show a loading message while the context is verifying the user.
    // This prevents a "flicker" to the login page on a page refresh.
    if (isLoading) {
        return <div>Loading...</div>;
    }
    
    // If the user is authenticated, render the nested child routes (the loan form).
    // The <Outlet /> component is a placeholder for the child routes.
    if (isAuthenticated) {
        return <Outlet />;
    }

    // If the user is not authenticated, redirect them to the login page.
    return <Navigate to="/login" />;
};

export default ProtectedRoute;