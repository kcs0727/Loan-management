'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { apiGet, apiPost } from '@/lib/api';
import type { AuthUser } from '@/lib/types';

type AuthContextValue = {
    user: AuthUser | null;
    isLoading: boolean;
    refreshUser: () => Promise<void>;
    login: (payload: { email: string; password: string }) => Promise<AuthUser>;
    register: (payload: { name: string; email: string; password: string }) => Promise<AuthUser>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    async function refreshUser() {
        try {
            const response = await apiGet<{ user: AuthUser }>('/auth/me');
            setUser(response.user);
        } catch {
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        void refreshUser();
    }, []);

    async function login(payload: { email: string; password: string }) {
        const response = await apiPost<{ user: AuthUser }>('/auth/login', JSON.stringify(payload));
        setUser(response.user);
        return response.user;
    }

    async function register(payload: { name: string; email: string; password: string }) {
        const response = await apiPost<{ user: AuthUser }>('/auth/register', JSON.stringify(payload));
        setUser(response.user);
        return response.user;
    }

    async function logout() {
        await apiPost('/auth/logout');
        setUser(null);
    }

    return (
        <>
            <AuthContext.Provider value={{ user, isLoading, refreshUser, login, register, logout }}>
                {children}
            </AuthContext.Provider>
            <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} newestOnTop closeButton />
        </>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside AppProvider');
    }
    return context;
}
