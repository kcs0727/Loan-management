'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/auth-form';
import { useAuth } from '@/components/app-provider';

export default function RegisterPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && user) {
            router.replace(user.role === 'BORROWER' ? '/borrower' : '/dashboard');
        }
    }, [isLoading, router, user]);

    if (isLoading) {
        return <div className="rounded-3xl border border-white/70 bg-white p-8 shadow-soft">Loading…</div>;
    }

    return (
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.78fr] px-4 py-6 sm:px-6">
            <AuthForm mode="register" />

            <aside className="relative overflow-hidden rounded-4xl border border-white/70 bg-linear-to-br from-ink via-slate-900 to-teal p-8 text-white shadow-soft sm:p-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_30%)]" />
                <div className="relative space-y-6">
                    <div className="space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sand">Borrower onboarding</p>
                        <h3 className="text-xl font-semibold leading-tight">Start with a clean profile</h3>
                        
                    </div>

                    <div className="grid gap-3">
                        {[
                            ['Step 1', 'Sign up and log in'],
                            ['Step 2', 'Personal details with BRE validation'],
                            ['Step 3', 'Salary slip upload and loan apply']
                        ].map(([step, text]) => (
                            <div key={step} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                <div className="text-xs uppercase tracking-[0.25em] text-sand">{step}</div>
                                <div className="mt-1 text-sm font-semibold text-white">{text}</div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4 text-sm text-white/85">
                        Secure authentication, clear eligibility checks, and guided progression from application to disbursal.
                    </div>
                </div>
            </aside>
        </div>
    );
}
