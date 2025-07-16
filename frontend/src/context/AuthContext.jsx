import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

// Create the context
const AuthContext = createContext();

// Create the provider component
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // This effect runs once when the app loads to check for a valid session cookie
    useEffect(() => {
        const verifyUser = async () => {
            try {
                // The /api/auth/user/ endpoint from dj-rest-auth returns user data
                // if the session cookie (JWT) is valid.
                const { data } = await axios.get('/api/auth/user/');
                setUser(data);
            } catch (error) {
                // If it fails, it means no one is logged in.
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        };
        verifyUser();
    }, []);

    const login = async (email, password) => {
        // This will throw an error on failure, which we'll catch in the component
        const { data } = await axios.post('/api/auth/login/', { email, password });
        setUser(data.user); // The login response includes the user object
    };

    const logout = async () => {
        try {
            await axios.post('/api/auth/logout/');
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            setUser(null);
        }
    };

    // The value provided to consuming components
    const value = {
        user,
        isAuthenticated: !!user,
        login,
        logout,
        isLoading,
    };

    // Don't render the app until we've checked for a user
    return (
        <AuthContext.Provider value={value}>
            {!isLoading && children}
        </AuthContext.Provider>
    );
}

// Custom hook to easily use the auth context in other components
export const useAuth = () => {
    return useContext(AuthContext);
};