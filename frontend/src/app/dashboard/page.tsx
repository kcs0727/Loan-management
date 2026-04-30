'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/app-provider';
import { AuthGate } from '@/components/auth-gate';
import { DashboardWorkspace } from '@/components/dashboard-workspace';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && user.role === 'BORROWER') {
      router.replace('/borrower');
    }
  }, [isLoading, router, user]);

  if (user?.role === 'BORROWER') {
    return null;
  }

  return (
    <AuthGate allowedRoles={['ADMIN', 'SALES', 'SANCTION', 'DISBURSEMENT', 'COLLECTION']}>
      <DashboardWorkspace role={user?.role ?? 'ADMIN'} />
    </AuthGate>
  );
}
