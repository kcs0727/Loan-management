import { BorrowerProfile, LoanCalculation } from './types';

export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function calculateAge(dateOfBirth: string): number {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDifference = today.getMonth() - birthDate.getMonth();
  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }
  return age;
}

export function runBre(profile: BorrowerProfile): string[] {
  const errors: string[] = [];
  if (!profile.fullName.trim()) {
    errors.push('Full name is required');
  }
  if (!PAN_REGEX.test(profile.pan.trim().toUpperCase())) {
    errors.push('PAN must match the format AAAAA9999A');
  }
  const age = calculateAge(profile.dateOfBirth);
  if (Number.isNaN(age)) {
    errors.push('Date of birth is required');
  } else if (age < 23 || age > 50) {
    errors.push('Applicant age must be between 23 and 50');
  }
  if (profile.monthlySalary < 25000) {
    errors.push('Monthly salary must be at least 25,000');
  }
  if (profile.employmentMode === 'UNEMPLOYED') {
    errors.push('Unemployed applicants are not eligible');
  }
  return errors;
}

export function calculateLoan(principalAmount: number, tenureDays: number): LoanCalculation {
  const simpleInterest = (principalAmount * 12 * tenureDays) / (365 * 100);
  return {
    principalAmount,
    tenureDays,
    simpleInterest,
    totalRepayment: principalAmount + simpleInterest
  };
}
