'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/app-provider';
import { AuthGate } from '@/components/auth-gate';
import { BorrowerWorkflow } from '@/components/borrower-workflow';

export default function BorrowerPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && user.role !== 'BORROWER') {
      router.replace('/dashboard');
    }
  }, [isLoading, router, user]);

  return (
    <AuthGate allowedRoles={['BORROWER']}>
      <BorrowerWorkflow />
    </AuthGate>
  );
}
