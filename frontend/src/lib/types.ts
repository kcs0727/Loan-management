export type Role = 'ADMIN' | 'SALES' | 'SANCTION' | 'DISBURSEMENT' | 'COLLECTION' | 'BORROWER';
export type LoanStatus = 'DRAFT' | 'PENDING' | 'SANCTIONED' | 'REJECTED' | 'DISBURSED' | 'CLOSED';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  borrowerProfile?: BorrowerProfile | null;
  lastLoginAt?: string | null;
  createdAt?: string | null;
};

export type BorrowerProfile = {
  fullName: string;
  pan: string;
  dateOfBirth: string;
  monthlySalary: number;
  employmentMode: 'SALARIED' | 'SELF_EMPLOYED' | 'UNEMPLOYED';
  salarySlip?: {
    url: string;
    publicId: string;
    originalName?: string;
    uploadedAt?: string;
  } | null;
};

export type Loan = {
  _id: string;
  borrower: { _id: string; name: string; email: string } | string;
  fullName: string;
  pan: string;
  dateOfBirth: string;
  monthlySalary: number;
  employmentMode: BorrowerProfile['employmentMode'];
  salarySlip?: {
    url: string;
    publicId: string;
    originalName?: string;
    uploadedAt?: string;
  } | null;
  principalAmount: number;
  tenureDays: number;
  annualInterestRate: number;
  simpleInterest: number;
  totalRepayment: number;
  status: LoanStatus;
  rejectionReason?: string;
  payments?: Array<{ utrNumber: string; amount: number; paidOn: string }>;
  remainingBalance?: number;
  createdAt: string;
};

export type LoanCalculation = {
  principalAmount: number;
  tenureDays: number;
  simpleInterest: number;
  totalRepayment: number;
};
