
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type { User } from '../types';

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (username: string, password_hash: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('session_token'));
    const [loading, setLoading] = useState<boolean>(true);

    const checkToken = useCallback(async () => {
        const storedToken = localStorage.getItem('session_token');
        if (storedToken) {
            try {
                const userProfile = await api.getUserFromToken(storedToken);
                if (userProfile) {
                    setUser(userProfile);
                    setToken(storedToken);
                } else {
                    localStorage.removeItem('session_token');
                    setUser(null);
                    setToken(null);
                }
            } catch (error) {
                console.error("Token validation failed", error);
                localStorage.removeItem('session_token');
            }
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        checkToken();
    }, [checkToken]);

    const login = async (username: string, password_hash: string) => {
        const { user, token } = await api.login(username, password_hash);
        localStorage.setItem('session_token', token);
        setUser(user);
        setToken(token);
    };

    const logout = () => {
        localStorage.removeItem('session_token');
        setUser(null);
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
