import type { LoanStatus } from '@/lib/types';

const styles: Record<LoanStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  PENDING: 'bg-amber-100 text-amber-800',
  SANCTIONED: 'bg-teal-100 text-teal-800',
  REJECTED: 'bg-rose-100 text-rose-800',
  DISBURSED: 'bg-emerald-100 text-emerald-800',
  CLOSED: 'bg-ink text-white'
};

export function StatusPill({ status }: { status: LoanStatus }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${styles[status]}`}>{status}</span>;
}
