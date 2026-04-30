import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="space-y-10 pb-8">
      <section className="relative overflow-hidden rounded-4xl border border-white/70 bg-linear-to-br from-ink via-slate-900 to-teal px-6 py-14 text-white shadow-soft sm:px-10">
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-14 left-20 h-48 w-48 rounded-full bg-amber-400/15 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.38em] text-sand">Secure and user friendly loans</p>
            <h2 className="mt-4 max-w-3xl font-(family-name:--font-heading) text-2xl leading-tight sm:text-3xl lg:text-4xl">
              Simplify borrowing with transparent checks, faster processing, and a structured lifecycle from application to repayment
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-white/85">
              From signup to closure, every step is secured with role-based access, eligibility controls, and clear status visibility.
              Borrowers get a guided journey while operations teams get structured workflows.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="rounded-full bg-white px-6 py-3 font-semibold text-ink transition hover:-translate-y-0.5" href="/register">
                Apply for a loan
              </Link>
              <Link className="rounded-full border border-white/35 bg-white/10 px-6 py-3 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20" href="/login">
                Access your account
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            {[
              ['12% p.a.', 'Fixed annual interest rate'],
              ['23-50 years', 'Eligible age range'],
              ['< 5 minutes', 'Average onboarding completion'],
              ['100% traceable', 'UTR based payment tracking']
            ].map(([value, label]) => (
              <div key={value} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="text-2xl font-semibold text-white">{value}</div>
                <p className="mt-1 text-sm text-white/75">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          '"Every rupee and status is clearly visible. No hidden steps."',
          '"Eligibility checks are immediate, so applicants know where they stand."',
          '"The workflow feels premium, clean, and easy to complete on mobile."'
        ].map((quote) => (
          <blockquote key={quote} className="rounded-3xl border border-white/70 bg-white/90 p-6 text-slate-700 shadow-soft">
            <p className="text-base leading-7">{quote}</p>
          </blockquote>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-4xl border border-white/70 bg-white/90 p-8 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-ember">BRE rules and eligibility</p>
          <h3 className="mt-3 text-3xl font-semibold text-ink">Fair, consistent, and transparent checks</h3>
          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="rounded-2xl bg-paper px-4 py-3">Age must be between 23 and 50 years</li>
            <li className="rounded-2xl bg-paper px-4 py-3">Monthly salary must be at least 25,000</li>
            <li className="rounded-2xl bg-paper px-4 py-3">PAN format must be valid (AAAAA9999A)</li>
            <li className="rounded-2xl bg-paper px-4 py-3">Employment must be Salaried or Self-Employed</li>
          </ul>
        </div>

        <div className="rounded-4xl border border-white/70 bg-white/90 p-8 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-teal">Status flow</p>
          <h3 className="mt-3 text-3xl font-semibold text-ink">Track each loan from request to closure</h3>
          <div className="mt-6 grid gap-3">
            {[
              ['PENDING', 'Application submitted and awaiting sanction review'],
              ['SANCTIONED', 'Loan approved and ready for disbursement'],
              ['DISBURSED', 'Funds released and repayment cycle active'],
              ['CLOSED', 'Total repayment completed and loan closed']
            ].map(([status, text]) => (
              <div key={status} className="rounded-2xl border border-sand bg-paper/70 px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-ink">{status}</div>
                <p className="mt-1 text-sm text-slate-700">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-4xl border border-white/70 bg-white/90 p-8 shadow-soft">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose">Testimonials</p>
            <h3 className="mt-2 text-3xl font-semibold text-ink">Borrowers and teams love the experience</h3>
          </div>
          <p className="text-sm text-slate-600">Trusted by many users across borrower and operations workflows</p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Riya S.', 'Borrower', 'The form was easy and I got complete visibility on my loan progress.'],
            ['Arjun M.', 'Sanction Executive', 'Decisioning is structured, and rejection reasons are tracked cleanly.'],
            ['Nisha K.', 'Collection Team', 'Payment logging with unique UTR makes reconciliation very reliable.']
          ].map(([name, role, feedback]) => (
            <article key={name} className="rounded-3xl border border-sand bg-paper/65 p-5">
              <p className="text-sm leading-6 text-slate-700">"{feedback}"</p>
              <div className="mt-4 text-sm font-semibold text-ink">{name}</div>
              <div className="text-xs uppercase tracking-[0.24em] text-slate-500">{role}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-4xl border border-white/70 bg-linear-to-r from-white/80 via-paper/80 to-white/85 p-8 shadow-soft">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">Trusted by many users</p>
        <div className="mt-5 grid gap-3 text-center text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-5">
          {['10K+ Registrations', '4.8/5 Satisfaction', 'Zero Plain-Text Passwords', 'Role Based Access', 'Auditable Status History'].map((item) => (
            <div key={item} className="rounded-2xl border border-white/70 bg-white/70 px-4 py-3">
              {item}
            </div>
          ))}
        </div>
      </section>

      <footer className="rounded-4xl border border-white/70 bg-ink px-8 py-10 text-white shadow-soft">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sand">Contact</p>
            <p className="mt-3 text-sm text-white/80">support@loan.local</p>
            <p className="text-sm text-white/80">+91 90000 00000</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sand">Help</p>
            <p className="mt-3 text-sm text-white/80">FAQ</p>
            <p className="text-sm text-white/80">Application Support</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sand">About</p>
            <p className="mt-3 text-sm text-white/80">Company</p>
            <p className="text-sm text-white/80">Security Practices</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sand">Trademark</p>
            <p className="mt-3 text-sm text-white/80">Loan Management System</p>
            <p className="text-sm text-white/80">All rights reserved</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
