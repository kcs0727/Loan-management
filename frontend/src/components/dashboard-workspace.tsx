'use client';

import { useEffect, useState } from 'react';
import { apiGet, apiPatch, apiPost } from '@/lib/api';
import { toast } from 'react-toastify';
import type { Loan, Role } from '@/lib/types';
import { StatusPill } from './status-pill';

type DashboardData = {
  leads: Array<{ _id: string; name: string; email: string }>;
  sanctionLoans: Loan[];
  disbursementLoans: Loan[];
  collectionLoans: Loan[];
};

const moduleConfig: Array<{ key: keyof DashboardData; title: string; subtitle: string; roles: Role[] }> = [
  { key: 'leads', title: 'Sales', subtitle: 'Registered borrowers who have not moved into an active application.', roles: ['ADMIN', 'SALES'] },
  { key: 'sanctionLoans', title: 'Sanction', subtitle: 'Pending loans awaiting approval or rejection.', roles: ['ADMIN', 'SANCTION'] },
  { key: 'disbursementLoans', title: 'Disbursement', subtitle: 'Sanctioned loans ready for release.', roles: ['ADMIN', 'DISBURSEMENT'] },
  { key: 'collectionLoans', title: 'Collection', subtitle: 'Disbursed loans with active repayment tracking.', roles: ['ADMIN', 'COLLECTION'] }
];

export function DashboardWorkspace({ role }: { role: Role }) {
  const [data, setData] = useState<DashboardData>({ leads: [], sanctionLoans: [], disbursementLoans: [], collectionLoans: [] });
  
  const [paymentForms, setPaymentForms] = useState<Record<string, { utrNumber: string; amount: string; paidOn: string }>>({});
  const [decisionForms, setDecisionForms] = useState<Record<string, { reason: string }>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const visibleModules = moduleConfig.filter((module) => module.roles.includes(role));

  async function loadData() {
    const nextData: DashboardData = {
      leads: [],
      sanctionLoans: [],
      disbursementLoans: [],
      collectionLoans: []
    };

    if (visibleModules.some((module) => module.key === 'leads')) {
      const response = await apiGet<{ leads: DashboardData['leads'] }>('/dashboard/sales/leads');
      nextData.leads = response.leads;
    }
    if (visibleModules.some((module) => module.key === 'sanctionLoans')) {
      const response = await apiGet<{ loans: Loan[] }>('/dashboard/sanction/loans');
      nextData.sanctionLoans = response.loans;
    }
    if (visibleModules.some((module) => module.key === 'disbursementLoans')) {
      const response = await apiGet<{ loans: Loan[] }>('/dashboard/disbursement/loans');
      nextData.disbursementLoans = response.loans;
    }
    if (visibleModules.some((module) => module.key === 'collectionLoans')) {
      const response = await apiGet<{ loans: Loan[] }>('/dashboard/collection/loans');
      nextData.collectionLoans = response.loans;
    }

    setData(nextData);
  }

  useEffect(() => {
    void loadData().catch((error) => toast.error(error instanceof Error ? error.message : 'Unable to load dashboard'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  async function handleSanctionDecision(loanId: string, decision: 'APPROVE' | 'REJECT') {
    const payload = { decision, reason: decision === 'REJECT' ? decisionForms[loanId]?.reason ?? '' : undefined };
    await apiPatch(`/dashboard/sanction/loans/${loanId}/decision`, JSON.stringify(payload));
    toast.success(`Loan ${decision.toLowerCase()}ed.`);
    await loadData();
  }

  async function handleDisburse(loanId: string) {
    await apiPatch(`/dashboard/disbursement/loans/${loanId}/disburse`);
    toast.success('Loan disbursed.');
    await loadData();
  }

  async function handlePayment(loanId: string) {
    const form = paymentForms[loanId];
    try {
      await apiPost(`/dashboard/collection/loans/${loanId}/payments`, JSON.stringify({ utrNumber: form?.utrNumber ?? '', amount: Number(form?.amount ?? 0), paidOn: form?.paidOn ?? '' }));
      toast.success('Payment recorded.');
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to record payment';
      toast.error(message);
    }
  }

  return (
    <div className="space-y-6">
      {visibleModules.map((module) => (
        <section className="rounded-4xl border border-white/70 bg-white p-8 shadow-soft" key={module.key}>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-ember">{module.title}</p>
          <p className="mt-2 text-slate-600">{module.subtitle}</p>
          <div className="mt-6 grid gap-4">

            {module.key === 'leads' ? (
              data.leads.length > 0 ? (
                data.leads.map((lead) => (
                  <div className="rounded-2xl border border-sand bg-paper p-4" key={lead._id}>
                    <div className="font-semibold text-ink">{lead.name}</div>
                    <div className="text-sm text-slate-600">{lead.email}</div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-600">No leads found.</p>
              )
            ) : null}

            {module.key === 'sanctionLoans' ? (
              data.sanctionLoans.length > 0 ? (
                data.sanctionLoans.map((loan) => (
                  <div className="rounded-2xl border border-sand bg-paper p-4" key={loan._id}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">{typeof loan.borrower === 'string' ? loan.borrower : loan.borrower?.name ?? 'Unknown'}</p>
                        <p className="text-sm text-slate-600">₹{loan.principalAmount.toLocaleString('en-IN')} over {loan.tenureDays} days</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button className="rounded-full border border-sand bg-white px-3 py-2 text-sm text-slate-600 cursor-pointer" onClick={() => setExpanded((s) => ({ ...s, [loan._id]: !s[loan._id] }))} type="button">{expanded[loan._id] ? '▲' : '▼'}</button>
                        <StatusPill status={loan.status} />
                      </div>
                    </div>
                    {expanded[loan._id] ? (
                      <div className="mt-3 text-sm text-slate-700">
                        <DetailRow label="Name" value={loan.fullName} />
                        <DetailRow label="Applied on" value={new Date(loan.createdAt).toLocaleString()} />
                        <DetailRow label="PAN" value={loan.pan} />
                        <DetailRow label="Date of birth" value={new Date(loan.dateOfBirth).toLocaleDateString()} />
                        <DetailRow label="Salary" value={`₹${loan.monthlySalary.toLocaleString('en-IN')}`} />
                        <DetailRow label="Employment mode" value={loan.employmentMode.replace('_', ' ')} />
                        <DetailRow label="Salary file" value={loan.salarySlip?.url ? <a className="text-teal underline" href={loan.salarySlip.url} target="_blank" rel="noreferrer">{loan.salarySlip.originalName ?? 'View file'}</a> : 'Not uploaded'} />
                        <DetailRow label="Principal amount" value={`₹${loan.principalAmount.toLocaleString('en-IN')}`} />
                        <DetailRow label="Tenure" value={`${loan.tenureDays} days`} />
                        <DetailRow label="Interest" value={`${loan.annualInterestRate}% p.a.`} />
                        <DetailRow label="Total repayment" value={`₹${loan.totalRepayment.toFixed(2)}`} />
                        <DetailRow label="Remaining" value={`₹${(loan.remainingBalance ?? 0).toFixed(2)}`} />
                      </div>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-3">
                      <input className="rounded-full border border-sand bg-white px-4 py-2 text-sm" placeholder="Rejection reason" value={decisionForms[loan._id]?.reason ?? ''} onChange={(event) => setDecisionForms((current) => ({ ...current, [loan._id]: { reason: event.target.value } }))} />
                      <button className="rounded-full bg-teal px-4 py-2 text-white cursor-pointer" onClick={() => void handleSanctionDecision(loan._id, 'APPROVE')} type="button">
                        Approve
                      </button>
                      <button className="rounded-full bg-rose-600 px-4 py-2 text-white cursor-pointer" onClick={() => void handleSanctionDecision(loan._id, 'REJECT')} type="button">
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-600">No pending loans.</p>
              )
            ) : null}

            {module.key === 'disbursementLoans' ? (
              data.disbursementLoans.length > 0 ? (
                data.disbursementLoans.map((loan) => (
                  <div className="rounded-2xl border border-sand bg-paper p-4" key={loan._id}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">{typeof loan.borrower === 'string' ? loan.borrower : loan.borrower?.name ?? 'Unknown'}</p>
                        <p className="text-sm text-slate-600">Repayment ₹{loan.totalRepayment.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button className="rounded-full border border-sand bg-white px-3 py-2 text-sm text-slate-600 cursor-pointer" onClick={() => setExpanded((s) => ({ ...s, [loan._id]: !s[loan._id] }))} type="button">{expanded[loan._id] ? '▲' : '▼'}</button>
                        <StatusPill status={loan.status} />
                      </div>
                    </div>
                    {expanded[loan._id] ? (
                      <div className="mt-3 text-sm text-slate-700">
                        <DetailRow label="Name" value={loan.fullName} />
                        <DetailRow label="Applied on" value={new Date(loan.createdAt).toLocaleString()} />
                        <DetailRow label="PAN" value={loan.pan} />
                        <DetailRow label="Date of birth" value={new Date(loan.dateOfBirth).toLocaleDateString()} />
                        <DetailRow label="Salary" value={`₹${loan.monthlySalary.toLocaleString('en-IN')}`} />
                        <DetailRow label="Employment mode" value={loan.employmentMode.replace('_', ' ')} />
                        <DetailRow label="Salary file" value={loan.salarySlip?.url ? <a className="text-teal underline" href={loan.salarySlip.url} target="_blank" rel="noreferrer">{loan.salarySlip.originalName ?? 'View file'}</a> : 'Not uploaded'} />
                        <DetailRow label="Principal amount" value={`₹${loan.principalAmount.toLocaleString('en-IN')}`} />
                        <DetailRow label="Tenure" value={`${loan.tenureDays} days`} />
                        <DetailRow label="Interest" value={`${loan.annualInterestRate}% p.a.`} />
                        <DetailRow label="Total repayment" value={`₹${loan.totalRepayment.toFixed(2)}`} />
                        <DetailRow label="Remaining" value={`₹${(loan.remainingBalance ?? 0).toFixed(2)}`} />
                      </div>
                    ) : null}
                    <button className="mt-4 rounded-full bg-ink px-4 py-2 text-white cursor-pointer" onClick={() => void handleDisburse(loan._id)} type="button">
                      Mark disbursed
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-600">No sanctioned loans ready for disbursement.</p>
              )
            ) : null}

            {module.key === 'collectionLoans' ? (
              data.collectionLoans.length > 0 ? (
                data.collectionLoans.map((loan) => {
                  const payment = paymentForms[loan._id] ?? { utrNumber: '', amount: '', paidOn: '' };
                  const paidSoFar = (loan.payments ?? []).reduce((total, entry) => total + entry.amount, 0);
                  const outstandingBalance = loan.totalRepayment - paidSoFar;
                  return (
                    <div className="rounded-2xl border border-sand bg-paper p-4" key={loan._id}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-ink">{typeof loan.borrower === 'string' ? loan.borrower : loan.borrower?.name ?? 'Unknown'}</p>
                          <p className="text-sm text-slate-600">Outstanding: ₹{outstandingBalance.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button className="rounded-full border border-sand bg-white px-3 py-2 text-sm text-slate-600 cursor-pointer" onClick={() => setExpanded((s) => ({ ...s, [loan._id]: !s[loan._id] }))} type="button">{expanded[loan._id] ? '▲' : '▼'}</button>
                          <StatusPill status={loan.status} />
                        </div>
                      </div>
                      {expanded[loan._id] ? (
                        <div className="mt-3 text-sm text-slate-700">
                            <DetailRow label="Name" value={loan.fullName} />
                            <DetailRow label="Applied on" value={new Date(loan.createdAt).toLocaleString()} />
                            <DetailRow label="PAN" value={loan.pan} />
                            <DetailRow label="Date of birth" value={new Date(loan.dateOfBirth).toLocaleDateString()} />
                            <DetailRow label="Salary" value={`₹${loan.monthlySalary.toLocaleString('en-IN')}`} />
                            <DetailRow label="Employment mode" value={loan.employmentMode.replace('_', ' ')} />
                            <DetailRow label="Salary file" value={loan.salarySlip?.url ? <a className="text-teal underline" href={loan.salarySlip.url} target="_blank" rel="noreferrer">{loan.salarySlip.originalName ?? 'View file'}</a> : 'Not uploaded'} />
                            <DetailRow label="Principal amount" value={`₹${loan.principalAmount.toLocaleString('en-IN')}`} />
                            <DetailRow label="Tenure" value={`${loan.tenureDays} days`} />
                            <DetailRow label="Interest" value={`${loan.annualInterestRate}% p.a.`} />
                            <DetailRow label="Total repayment" value={`₹${loan.totalRepayment.toFixed(2)}`} />
                            <DetailRow label="Remaining" value={`₹${(loan.remainingBalance ?? 0).toFixed(2)}`} />
                        </div>
                      ) : null}
                      <div className="mt-4 grid gap-3 md:grid-cols-3">
                        <input className="rounded-full border border-sand bg-white px-4 py-2 text-sm" placeholder="UTR number" value={payment.utrNumber} onChange={(event) => setPaymentForms((current) => ({ ...current, [loan._id]: { ...payment, utrNumber: event.target.value } }))} />
                        <input className="rounded-full border border-sand bg-white px-4 py-2 text-sm" placeholder="Amount" type="number" value={payment.amount} onChange={(event) => setPaymentForms((current) => ({ ...current, [loan._id]: { ...payment, amount: event.target.value } }))} />
                        <input className="rounded-full border border-sand bg-white px-4 py-2 text-sm" type="date" value={payment.paidOn} onChange={(event) => setPaymentForms((current) => ({ ...current, [loan._id]: { ...payment, paidOn: event.target.value } }))} />
                      </div>
                      <button className="mt-4 rounded-full bg-teal px-4 py-2 text-white cursor-pointer" onClick={() => void handlePayment(loan._id)} type="button">
                        Record payment
                      </button>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-slate-600">No active disbursed loans.</p>
              )
            ) : null}
          </div>
        </section>
      ))}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className=" py-3">
      <div className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-medium text-ink">{value}</div>
    </div>
  );
}
