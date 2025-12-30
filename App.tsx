
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import LoginPage from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { Spinner } from './components/common';
import type { User } from './types';

const App: React.FC = () => {
    return (
        <LanguageProvider>
            <ThemeProvider>
                <AuthProvider>
                    <Main />
                </AuthProvider>
            </ThemeProvider>
        </LanguageProvider>
    );
};

const Main: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-dark-bg">
                <Spinner />
            </div>
        );
    }
    
    return (
        <HashRouter>
            <Routes>
                <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
                <Route path="/*" element={
                    <ProtectedRoute user={user}>
                        {user?.role === 'admin' ? <AdminDashboard /> : <UserDashboard />}
                    </ProtectedRoute>
                } />
            </Routes>
        </HashRouter>
    );
};

interface ProtectedRouteProps {
    user: User | null;
    children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ user, children }) => {
    if (!user) {
        return <Navigate to="/login" />;
    }
    return <>{children}</>;
};

export default App;
