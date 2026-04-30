import type { Metadata } from 'next';
import { Space_Grotesk, Manrope } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/app-provider';
import { SiteHeader } from '@/components/site-header';

const headingFont = Space_Grotesk({ subsets: ['latin'], variable: '--font-heading' });
const bodyFont = Manrope({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Loan Management System',
  description: 'Borrower portal and operations dashboard for loan lifecycle management'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body>
        <AppProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-7xl px-6 py-10">{children}</main>
        </AppProvider>
      </body>
    </html>
  );
}
