'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './app-provider';
import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';
import type { Loan } from '@/lib/types';

export function SiteHeader() {
    const { user, logout } = useAuth();
    const [showProfile, setShowProfile] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    async function handleLogout() {
        const confirmLogout = window.confirm("Are you sure you want to logout?");
        if (!confirmLogout) return;

        await logout();
        router.push('/login');
    }

    return (
        <header className="sticky top-0 z-20 border-b border-white/60 bg-white/75 backdrop-blur-xl">
            <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">

                <div className="flex items-center gap-3">
                    <Link className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-sm font-bold text-white shadow-soft" href="/">
                        LMS
                    </Link>
                    <div>
                        <p className="text-xs sm:text-base font-bold uppercase tracking-[0.38em] text-ember">Loan Management System</p>
                        <h1 className="text-xs font-semibold text-slate-600">Apply, approve, and manage loans seamlessly</h1>
                    </div>
                </div>

                <nav className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    <Link
                        className={`rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 transition hover:-translate-y-0.5 hover:bg-ink ${pathname === '/' ? 'bg-ink text-white shadow-soft' : 'bg-white text-ink'}`}
                        href="/"
                    >
                        Home
                    </Link>

                    {!user && (
                        <>
                            <Link
                                className={`rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 transition hover:-translate-y-0.5 hover:bg-ink ${pathname === '/borrower' ? 'bg-ink text-white shadow-soft' : 'bg-white text-ink'}`}
                                href="/borrower"
                            >
                                Apply
                            </Link>

                            <Link
                                className={`rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 transition hover:-translate-y-0.5 hover:bg-ink ${pathname === '/dashboard' ? 'bg-ink text-white shadow-soft' : 'bg-white text-ink'}`}
                                href="/dashboard"
                            >
                                Dashboard
                            </Link>
                        </>
                    )}

                    {user?.role === 'BORROWER' && (
                        <Link
                            className={`rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 transition hover:-translate-y-0.5 hover:bg-ink ${pathname === '/borrower' ? 'bg-ink text-white shadow-soft' : 'bg-white text-ink'}`}
                            href="/borrower"
                        >
                            Apply
                        </Link>
                    )}
                    {user && user.role !=='BORROWER' && (
                        <>
                            <Link
                                className={`rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 transition hover:-translate-y-0.5 hover:bg-ink ${pathname === '/dashboard' ? 'bg-ink text-white shadow-soft' : 'bg-white text-ink'}`}
                                href="/dashboard"
                            >
                                Dashboard
                            </Link>
                        </>
                    )}


                    {user ? (
                        <>
                            {/* <button onClick={() => setShowProfile(true)} className="rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 bg-white text-ink transition hover:-translate-y-0.5 hover:bg-ink cursor-pointer" type="button">
                                Profile
                            </button> */}
                            <button className="rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 bg-teal text-white transition hover:-translate-y-0.5 hover:bg-teal/90 cursor-pointer" onClick={handleLogout} type="button">
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link className="rounded-xl px-2 py-1 sm:rounded-full sm:px-4 sm:py-2 bg-teal text-white transition hover:-translate-y-0.5 hover:bg-teal/90" href="/login">
                            Login
                        </Link>
                    )}
                </nav>
            </div>

            {showProfile ? <ProfileModal user={user} onClose={() => setShowProfile(false)} /> : null}
        </header>
    );
}

function ProfileModal({ user, onClose }: { user: any; onClose: () => void }) {
    const [loans, setLoans] = useState<Loan[] | null>(null);

    useEffect(() => {
        async function load() {
            try {
                const json = await apiGet<{ loans: any[] }>('/borrower/loans');
                setLoans(json.loans ?? []);
            } catch (err) {
                setLoans([]);
            }
        }
        load();
    }, []);

    return (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/40">
            <div className="w-full max-w-4xl rounded-3xl border border-white/70 bg-white p-6 shadow-soft">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-ember">Profile details</p>
                        <h3 className="mt-2 text-2xl font-semibold text-ink">{user?.name}</h3>
                        <p className="text-sm text-slate-600">{user?.email}</p>
                    </div>
                    <button onClick={onClose} className="rounded-full border border-sand bg-paper px-4 py-2 text-sm text-ink" type="button">Close</button>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                    <section className="rounded-3xl border border-sand bg-paper/50 p-5">
                        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Account info</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <InfoCard label="Name" value={user?.name ?? '—'} />
                            <InfoCard label="Email" value={user?.email ?? '—'} />
                            <InfoCard label="Role" value={user?.role ?? '—'} />
                            <InfoCard label="Registered at" value={user?.createdAt ? new Date(user.createdAt).toLocaleString() : '—'} />
                            <InfoCard label="Last login" value={user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : '—'} />
                        </div>

                        <div className="mt-4 rounded-2xl border border-white/80 bg-white p-4">
                            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Borrower profile</p>
                            <div className="mt-3 grid gap-3">
                                <InfoRow label="Full name" value={user?.borrowerProfile?.fullName ?? '—'} />
                                <InfoRow label="PAN" value={user?.borrowerProfile?.pan ?? '—'} />
                                <InfoRow label="Date of birth" value={user?.borrowerProfile?.dateOfBirth ? new Date(user.borrowerProfile.dateOfBirth).toLocaleDateString() : '—'} />
                                <InfoRow label="Monthly salary" value={user?.borrowerProfile ? `₹${user.borrowerProfile.monthlySalary.toLocaleString('en-IN')}` : '—'} />
                                <InfoRow label="Employment mode" value={user?.borrowerProfile?.employmentMode ? user.borrowerProfile.employmentMode.replace('_', ' ') : '—'} />
                                <InfoRow label="Salary file" value={user?.borrowerProfile?.salarySlip?.url ? <a className="text-teal underline" href={user.borrowerProfile.salarySlip.url} target="_blank" rel="noreferrer">{user.borrowerProfile.salarySlip.originalName ?? 'View file'}</a> : 'Not uploaded'} />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-3xl border border-sand bg-white p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Loan history</p>
                                <p className="text-sm text-slate-600">All applications, statuses, and payment details</p>
                            </div>
                        </div>
                        {loans ? (
                            loans.length > 0 ? (
                                <div className="mt-4 space-y-3">
                                    {loans.map((loan) => <LoanItem key={loan._id} loan={loan} />)}
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-slate-600">No loans found.</p>
                            )
                        ) : (
                            <p className="mt-4 text-sm text-slate-600">Loading…</p>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

function LoanItem({ loan }: { loan: any }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="rounded-3xl border border-sand bg-paper/55 p-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <div className="font-semibold text-ink">₹{loan.principalAmount.toLocaleString('en-IN')} • {loan.status}</div>
                    <div className="text-sm text-slate-600">Applied: {new Date(loan.createdAt).toLocaleDateString()}</div>
                </div>
                <button onClick={() => setOpen((s) => !s)} className="rounded-full border border-sand bg-white px-3 py-2 text-sm text-slate-600" type="button">{open ? '▲' : '▼'}</button>
            </div>
            {open ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-slate-700">
                    <InfoRow label="Name" value={loan.fullName} />
                    <InfoRow label="Applied on" value={new Date(loan.createdAt).toLocaleString()} />
                    <InfoRow label="PAN" value={loan.pan} />
                    <InfoRow label="Date of birth" value={new Date(loan.dateOfBirth).toLocaleDateString()} />
                    <InfoRow label="Salary" value={`₹${loan.monthlySalary.toLocaleString('en-IN')}`} />
                    <InfoRow label="Employment mode" value={loan.employmentMode.replace('_', ' ')} />
                    <InfoRow label="Salary file" value={loan.salarySlip?.url ? <a className="text-teal underline" href={loan.salarySlip.url} target="_blank" rel="noreferrer">{loan.salarySlip.originalName ?? 'View file'}</a> : 'Not uploaded'} />
                    <InfoRow label="Principal amount" value={`₹${loan.principalAmount.toLocaleString('en-IN')}`} />
                    <InfoRow label="Tenure" value={`${loan.tenureDays} days`} />
                    <InfoRow label="Interest" value={`${loan.annualInterestRate}% p.a.`} />
                    <InfoRow label="Total repayment" value={`₹${loan.totalRepayment.toFixed(2)}`} />
                    <InfoRow label="Remaining balance" value={`₹${(loan.remainingBalance ?? 0).toFixed(2)}`} />
                    <div className="sm:col-span-2 rounded-2xl bg-white p-3">
                        <div className="font-semibold text-ink">Payments</div>
                        {(loan.payments ?? []).length === 0 ? <p className="mt-2 text-sm text-slate-600">No payments</p> : (
                            <ul className="mt-2 space-y-2 text-sm">
                                {(loan.payments ?? []).map((p: any) => <li key={p.utrNumber} className="rounded-xl bg-paper px-3 py-2">UTR {p.utrNumber} • ₹{p.amount.toFixed(2)} • {new Date(p.paidOn).toLocaleDateString()}</li>)}
                            </ul>
                        )}
                    </div>
                </div>
            ) : null}
        </div>
    );
}

function InfoCard({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-2xl bg-white px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">{label}</div>
            <div className="mt-1 text-sm font-medium text-ink">{value}</div>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-white/70 bg-white px-4 py-3">
            <div className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</div>
            <div className="mt-1 text-sm font-medium text-ink">{value}</div>
        </div>
    );
}
