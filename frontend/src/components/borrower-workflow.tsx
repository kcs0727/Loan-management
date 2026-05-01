'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { apiGet, apiPatch, apiPost } from '@/lib/api';
import { calculateLoan, runBre } from '@/lib/bre';
import type { BorrowerProfile, Loan } from '@/lib/types';
import { StatusPill } from './status-pill';

const initialProfile: BorrowerProfile = {
    fullName: '',
    pan: '',
    dateOfBirth: '',
    monthlySalary: 25000,
    employmentMode: 'SALARIED'
};

type BorrowerProfileWithSlip = BorrowerProfile & {
    salarySlip?: {
        url: string;
        publicId: string;
        originalName: string;
        uploadedAt: string;
    };
};

export function BorrowerWorkflow() {
    const [profile, setProfile] = useState<BorrowerProfile>(initialProfile);
    const [profileErrors, setProfileErrors] = useState<string[]>([]);
    const [loan, setLoan] = useState<Loan | null>(null);
    const [principalAmount, setPrincipalAmount] = useState(50000);
    const [tenureDays, setTenureDays] = useState(30);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [uploadedSlip, setUploadedSlip] = useState<{ originalName: string; url: string } | null>(null);
    const [loanOpen, setLoanOpen] = useState(false);

    const calculation = useMemo(() => calculateLoan(principalAmount, tenureDays), [principalAmount, tenureDays]);

    async function loadApplication() {
        try {
            const response = await apiGet<{ loan: Loan | null; borrowerProfile: BorrowerProfileWithSlip }>('/borrower/application');
            setLoan(response.loan);
            if (response.borrowerProfile) {
                setProfile(response.borrowerProfile);
                if (response.borrowerProfile.salarySlip) {
                    setUploadedSlip({
                        originalName: response.borrowerProfile.salarySlip.originalName,
                        url: response.borrowerProfile.salarySlip.url
                    });
                }
            }
            if (response.loan) {
                setPrincipalAmount(response.loan.principalAmount);
                setTenureDays(response.loan.tenureDays);
            }
        } catch (error) {
            console.error('Error loading application:', error);
        }
    }

    useEffect(() => {
        void loadApplication();
    }, []);

    async function saveProfile() {
        const errors = runBre(profile);
        setProfileErrors(errors);
        if (errors.length > 0) {
            return;
        }

        setIsSubmitting(true);
        try {
            await apiPatch('/borrower/profile', JSON.stringify(profile));
            toast.success('Profile saved successfully');
            await loadApplication();
        } catch (submitError) {
            const errorMsg = submitError instanceof Error ? submitError.message : 'Unable to save profile';
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    }

    async function uploadSalarySlip() {
        if (!file) {
            toast.error('Choose a salary slip first');
            return;
        }
        const upload = new FormData();
        upload.append('salarySlip', file);

        setIsSubmitting(true);
        try {
            const response = await apiPost<{ salarySlip: { originalName: string; url: string } }>('/borrower/salary-slip', upload);
            setUploadedSlip(response.salarySlip);
            setFile(null);
            toast.success('Salary slip uploaded successfully');
            await loadApplication();
        } catch (submitError) {
            const errorMsg = submitError instanceof Error ? submitError.message : 'Unable to upload salary slip';
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    }

    async function applyForLoan() {
        const confirmLogout = window.confirm("Are you sure you want to apply for loan?");
        if (!confirmLogout) return;

        // prevent creating new application if active application exists
        if (loan && !['REJECTED', 'CLOSED'].includes(loan.status)) {
            toast.info('You already have an active application.');
            return;
        }

        setIsSubmitting(true);
        try {
            await apiPost('/borrower/apply', JSON.stringify({ principalAmount, tenureDays }));
            toast.success('Application submitted');
            await loadApplication();
        } catch (submitError) {
            const errorMsg = submitError instanceof Error ? submitError.message : 'Unable to submit loan application';
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="grid w-full min-w-0 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="grid min-w-0 gap-6">
                {/* Manage Profile Section */}
                <section className="rounded-4xl border border-white/70 bg-white p-4 sm:p-8 shadow-soft">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-ember">Step 1</p>
                            <h2 className="font-(family-name:--font-heading) text-2xl text-ink">Personal details</h2>
                        </div>
                        <button className="rounded-full bg-ink px-4 py-2 text-white disabled:opacity-60 cursor-pointer" disabled={isSubmitting} onClick={saveProfile} type="button">
                            Save details
                        </button>
                    </div>
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        <label className="grid gap-2 text-sm font-medium text-slate-700 md:col-span-2">
                            Full name
                            <input className="rounded-2xl border border-sand bg-paper px-4 py-3" value={profile.fullName} onChange={(event) => setProfile({ ...profile, fullName: event.target.value })} />
                        </label>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            PAN
                            <input className="rounded-2xl border border-sand bg-paper px-4 py-3 uppercase" value={profile.pan} onChange={(event) => setProfile({ ...profile, pan: event.target.value.toUpperCase() })} />
                        </label>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Date of birth
                            <input className="rounded-2xl border border-sand bg-paper px-4 py-3" type="date" value={profile.dateOfBirth} onChange={(event) => setProfile({ ...profile, dateOfBirth: event.target.value })} />
                        </label>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Monthly salary
                            <input className="rounded-2xl border border-sand bg-paper px-4 py-3" type="number" min="0" value={profile.monthlySalary} onChange={(event) => setProfile({ ...profile, monthlySalary: Number(event.target.value) })} />
                        </label>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Employment mode
                            <select className="rounded-2xl border border-sand bg-paper px-4 py-3" value={profile.employmentMode} onChange={(event) => setProfile({ ...profile, employmentMode: event.target.value as BorrowerProfile['employmentMode'] })}>
                                <option value="SALARIED">Salaried</option>
                                <option value="SELF_EMPLOYED">Self-employed</option>
                                <option value="UNEMPLOYED">Unemployed</option>
                            </select>
                        </label>
                    </div>
                    {profileErrors.length > 0 ? (
                        <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {profileErrors.map((error) => (
                                <p key={error}>{error}</p>
                            ))}
                        </div>
                    ) : null}
                </section>

                {/* Upload Salary Slip Section */}
                <section className="rounded-4xl border border-white/70 bg-white p-4 shadow-soft sm:p-8">
                    <p className="text-sm font-semibold uppercase tracking-[0.35em] text-teal">Step 2</p>
                    <h2 className="mt-2 font-(family-name:--font-heading) text-2xl text-ink">Salary slip</h2>
                    <div className="mt-6">
                        {uploadedSlip ? (
                            <div className="mb-4 rounded-2xl bg-teal-50 p-4">
                                <p className="text-sm text-teal-700">
                                    <strong>Uploaded:</strong> {uploadedSlip.originalName}
                                </p>
                                <a href={uploadedSlip.url} target="_blank" rel="noopener noreferrer" className="text-sm text-teal-600 underline hover:text-teal-700">
                                    View file
                                </a>
                            </div>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-3">
                            <input accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" type="file" className='cursor-pointer' onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
                            <button className="rounded-full bg-teal px-4 py-2 text-white disabled:opacity-60 cursor-pointer" disabled={isSubmitting || !file} onClick={uploadSalarySlip} type="button">
                                {uploadedSlip ? 'Re-upload' : 'Upload'}
                            </button>
                        </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">Accepted: PDF, JPG, PNG. Maximum size: 5 MB.</p>
                </section>

                {/* Loan Configuration Section */}
                <section className="rounded-4xl border border-white/70 bg-white p-4 shadow-soft sm:p-8">
                    <p className="text-sm font-semibold uppercase tracking-[0.35em] text-rose">Step 3</p>
                    <h2 className="mt-2 font-(family-name:--font-heading) text-2xl text-ink">Loan configuration</h2>
                    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
                        <div className="grid gap-5">
                            <label className="grid gap-3 text-sm font-medium text-slate-700">
                                Loan amount: ₹{principalAmount.toLocaleString('en-IN')}
                                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                                    <input className="w-full min-w-0 sm:flex-1" max={500000} min={50000} type="range" value={principalAmount} onChange={(event) => setPrincipalAmount(Number(event.target.value))} />
                                    <input className="w-full rounded-full border border-sand bg-white px-3 py-2 text-sm sm:w-28" type="number" min={50000} max={500000} value={principalAmount} onChange={(e) => setPrincipalAmount(Number(e.target.value || 0))} />
                                </div>
                            </label>
                            <label className="grid gap-3 text-sm font-medium text-slate-700">
                                Tenure: {tenureDays} days
                                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                                    <input className="w-full min-w-0 sm:flex-1" max={365} min={30} type="range" value={tenureDays} onChange={(event) => setTenureDays(Number(event.target.value))} />
                                    <input className="w-full rounded-full border border-sand bg-white px-3 py-2 text-sm sm:w-20" type="number" min={30} max={365} value={tenureDays} onChange={(e) => setTenureDays(Number(e.target.value || 0))} />
                                </div>
                            </label>
                            <button className="rounded-full bg-ink px-5 py-3 text-white disabled:opacity-60 cursor-pointer" disabled={isSubmitting} onClick={applyForLoan} type="button">
                                Apply for Loan
                            </button>
                        </div>
                        <div className="rounded-3xl bg-ink p-6 text-white">
                            <p className="text-sm uppercase tracking-[0.25em] text-sand">Live calculation</p>
                            <div className="mt-4 space-y-3 text-sm text-white/80">
                                <p>Interest rate: 12% p.a.</p>
                                <p>Simple interest: ₹{calculation.simpleInterest.toFixed(2)}</p>
                                <p className="text-lg font-semibold text-white">Total repayment: ₹{calculation.totalRepayment.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Application Status Sidebar */}
            <aside className="min-w-0 space-y-6">
                <section className="rounded-4xl border border-white/70 bg-white p-4 shadow-soft sm:p-8">
                    <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">Application status</p>
                    {loan ? (
                        <div className="mt-4 rounded-3xl border border-sand bg-paper/60 p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-base font-semibold text-ink">Loan application</p>
                                </div>
                                <button className="rounded-full border border-sand bg-white px-3 py-2 text-sm text-slate-600 cursor-pointer" onClick={() => setLoanOpen((s) => !s)} type="button">
                                    {loanOpen ? '▲' : '▼'}
                                </button>
                            </div>
                            <div className="mt-2 grid gap-1 sm:grid-cols-2">
                                <DetailRow label="Applied date" value={new Date(loan.createdAt).toLocaleString()} />
                                <DetailRow label="Remaining balance" value={`₹${(loan.remainingBalance ?? 0).toFixed(2)}`} />
                                <DetailRow label="Status" value={<StatusPill status={loan.status} />} />
                            </div>
                            {loan.rejectionReason ? <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 break-words">{loan.rejectionReason}</p> : null}
                            {loanOpen ? (
                                <div className="mt-1 rounded-2xl border border-white/70 bg-white p-4 text-sm text-slate-700">
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <DetailRow label="Name" value={loan.fullName} />
                                        <DetailRow label="PAN" value={loan.pan} />
                                        <DetailRow label="Date of birth" value={new Date(loan.dateOfBirth).toLocaleDateString()} />
                                        <DetailRow label="Salary" value={`₹${loan.monthlySalary.toLocaleString('en-IN')}`} />
                                        <DetailRow label="Employment mode" value={loan.employmentMode.replace('_', ' ')} />
                                        <DetailRow label="Salary file" value={loan.salarySlip ? <a className="text-teal underline" href={loan.salarySlip.url} target="_blank" rel="noreferrer">{loan.salarySlip.originalName}</a> : 'Not uploaded'} />
                                        <DetailRow label="Principal amount" value={`₹${loan.principalAmount.toLocaleString('en-IN')}`} />
                                        <DetailRow label="Tenure" value={`${loan.tenureDays} days`} />
                                        <DetailRow label="Interest" value={`${loan.annualInterestRate}% p.a.`} />
                                        <DetailRow label="Total repayment" value={`₹${loan.totalRepayment.toFixed(2)}`} />
                                    </div>
                                    <p className="font-semibold text-ink mt-4">Payment history</p>
                                    {(loan.payments ?? []).length > 0 ? (
                                        <ul className="mt-4 space-y-2">
                                            {(loan.payments ?? []).map((payment) => (
                                                <li key={payment.utrNumber} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2">
                                                    <span>UTR {payment.utrNumber}</span>
                                                    <span>₹{payment.amount.toFixed(2)}</span>
                                                    <span>{new Date(payment.paidOn).toLocaleDateString()}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-2 text-slate-600">No payments recorded yet.</p>
                                    )}
                                </div>
                            ) : null}
                        </div>
                    ) : (
                        <p className="mt-4 text-sm text-slate-600">No application yet. Complete steps 1-3 and click "Apply for Loan".</p>
                    )}
                </section>
            </aside>
        </div>
    );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-2xl bg-white px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">{label}</div>
            <div className="mt-1 text-sm font-medium text-ink break-words">{value}</div>
        </div>
    );
}
