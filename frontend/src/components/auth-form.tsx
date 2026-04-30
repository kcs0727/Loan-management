'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './app-provider';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
    const router = useRouter();
    const { login, register } = useAuth();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            if (mode === 'register') {
                await register(form);
                router.push('/borrower');
            } else {
                const loggedInUser = await login({ email: form.email, password: form.password });
                router.push(loggedInUser.role === 'BORROWER' ? '/borrower' : '/dashboard');
            }
        } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Authentication failed');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="w-full max-w-lg mx-auto">
            <form onSubmit={handleSubmit} className="relative overflow-hidden rounded-4xl border border-white/70 bg-white/90 p-4 shadow-soft backdrop-blur sm:p-8">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ember via-teal to-ink" />

                <div className="space-y-3 text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-ember">
                        {mode === 'register' ? 'Borrower signup' : 'Secure login'}
                    </p>
                    <h2 className="text-xl font-semibold text-ink sm:text-3xl">
                        {mode === 'register' ? 'Create your loan account' : 'Welcome back'}
                    </h2>
                   
                </div>

                <div className="mt-8 space-y-4">
                    {mode === 'register' && (
                        <label className="block space-y-2 text-sm font-medium text-slate-700">
                            <span>Full name</span>
                            <input
                                placeholder="Full Name"
                                className="w-full mt-1  rounded-xl border border-sand bg-paper/80 px-4 py-3.5 text-ink placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-ember/40"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </label>
                    )}

                    <label className="block space-y-2 text-sm font-medium text-slate-700">
                        <span>Email address</span>
                        <input
                            placeholder="Email Address"
                            type="email"
                            className="w-full mt-1 rounded-xl border border-sand bg-paper/80 px-4 py-3.5 text-ink placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-ember/40"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </label>

                    <label className="block space-y-2 text-sm font-medium text-slate-700">
                        <span>Password</span>
                        <div className="relative">
                            <input
                                placeholder="Password"
                                type={showPassword ? 'text' : 'password'}
                                className="w-full mt-1 rounded-xl border border-sand bg-paper/80 px-4 py-3.5 pr-12 text-ink placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-ember/40"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                            />
                            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                                {showPassword ? 'Hide' : 'View'}
                            </button>
                        </div>
                    </label>
                </div>

                {error && (
                    <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-ink px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-ink/15 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                    {isSubmitting ? 'Processing...' : mode === 'register' ? 'Create account' : 'Login'}
                </button>

                <div className="mt-5 text-center text-sm text-slate-600">
                    {mode === 'register' ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <a
                        href={mode === 'register' ? '/login' : '/register'}
                        className="font-semibold text-ember underline-offset-4 hover:underline"
                    >
                        {mode === 'register' ? 'Login here' : 'Create one now'}
                    </a>
                </div>
            </form>
        </div>
    );
}