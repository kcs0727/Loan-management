'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './app-provider';

export function AuthGate({ allowedRoles, children }: { allowedRoles: string[]; children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) {
      return;
    }
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      router.replace(user.role === 'BORROWER' ? '/borrower' : '/dashboard');
    }
  }, [allowedRoles, isLoading, router, user]);

  if (isLoading || !user) {
    return <div className="rounded-3xl border border-white/70 bg-white p-8 text-slate-600 shadow-soft">Loading session…</div>;
  }

  if (!allowedRoles.includes(user.role)) {
    return <div className="rounded-3xl border border-white/70 bg-white p-8 text-slate-600 shadow-soft">Redirecting…</div>;
  }

  return <>{children}</>;
}
