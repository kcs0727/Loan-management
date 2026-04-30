'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/auth-form';
import { useAuth } from '@/components/app-provider';

export default function LoginPage() {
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
        <div className="flex items-center justify-center px-4 py-6 sm:px-6">
            <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-center">

                <AuthForm mode="login" />

                <div className="relative overflow-hidden rounded-4xl border border-white/70 bg-linear-to-br from-ink via-slate-900 to-teal p-8 text-white shadow-soft sm:p-10">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_30%)]" />
                    <div className="relative space-y-6">
                        <div className="space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sand">Quick access</p>
                            <h3 className="text-xl font-semibold leading-tight">Demo accounts for instant testing</h3>
                            <p className="max-w-md text-sm leading-6 text-white/80">
                                Use any of the seeded credentials below to log in and test each role immediately.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {[
                                ['admin@loan.local', 'ADMIN'],
                                ['sales@loan.local', 'SALES'],
                                ['sanction@loan.local', 'SANCTION'],
                                ['disbursement@loan.local', 'DISBURSEMENT'],
                                ['collection@loan.local', 'COLLECTION'],
                                ['borrower@loan.local', 'BORROWER']
                            ].map(([email, role]) => (
                                <div key={email} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                    <div className="text-sm font-semibold text-white">{email}</div>
                                    <div className="mt-1 text-xs uppercase tracking-[0.25em] text-sand">{role}</div>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/10 p-4 text-sm text-white/85">
                            Password for all demo accounts: <span className="font-semibold text-white">Password@123</span>
                        </div>

                        
                    </div>
                </div>
            </div>
        </div>
    );
}
