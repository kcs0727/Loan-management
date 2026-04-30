import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { LoanModel } from '../models/Loan';
import { PaymentModel } from '../models/Payment';
import { UserModel } from '../models/User';
import { HttpError } from '../utils/httpError';

export async function getSalesLeads(_request: Request, response: Response): Promise<void> {
  const borrowers = await UserModel.find({ role: 'BORROWER' }).select('name email borrowerProfile createdAt').lean();
  const leadIds = new Set(
    (await LoanModel.find({ status: { $in: ['DRAFT', 'PENDING', 'SANCTIONED', 'DISBURSED', 'CLOSED', 'REJECTED'] } }).distinct('borrower')).map(String)
  );

  const leads = borrowers.filter((borrower) => !leadIds.has(String(borrower._id)));
  response.json({ leads });
}

export async function getSanctionLoans(_request: Request, response: Response): Promise<void> {
  const loans = await LoanModel.find({ status: 'PENDING' }).populate('borrower', 'name email').sort({ createdAt: -1 }).lean();
  const enriched = loans.map((loan) => {
    const paid = (loan.payments ?? []).reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
    return { ...loan, remainingBalance: Number((loan.totalRepayment - paid).toFixed(2)) };
  });
  response.json({ loans: enriched });
}

export async function decideSanction(request: Request, response: Response): Promise<void> {
  const loan = await LoanModel.findById(request.params.id);
  if (!loan) {
    throw new HttpError(404, 'Loan not found');
  }
  if (loan.status !== 'PENDING') {
    throw new HttpError(400, 'Only pending loans can be sanctioned');
  }

  const { decision, reason } = request.body as { decision?: 'APPROVE' | 'REJECT'; reason?: string };
  if (!decision) {
    throw new HttpError(400, 'Decision is required');
  }

  if (decision === 'REJECT') {
    if (!reason) {
      throw new HttpError(400, 'A rejection reason is required');
    }
    loan.status = 'REJECTED';
    loan.rejectionReason = reason;
  } else {
    loan.status = 'SANCTIONED';
    loan.rejectionReason = undefined;
  }

  loan.sanctionedBy = new Types.ObjectId(request.user!.id);
  await loan.save();
  response.json({ message: `Loan ${decision.toLowerCase()}ed`, loan });
}

export async function getDisbursementLoans(_request: Request, response: Response): Promise<void> {
  const loans = await LoanModel.find({ status: 'SANCTIONED' }).populate('borrower', 'name email').sort({ createdAt: -1 }).lean();
  const enriched = loans.map((loan) => {
    const paid = (loan.payments ?? []).reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
    return { ...loan, remainingBalance: Number((loan.totalRepayment - paid).toFixed(2)) };
  });
  response.json({ loans: enriched });
}

export async function disburseLoan(request: Request, response: Response): Promise<void> {
  const loan = await LoanModel.findById(request.params.id);
  if (!loan) {
    throw new HttpError(404, 'Loan not found');
  }
  if (loan.status !== 'SANCTIONED') {
    throw new HttpError(400, 'Only sanctioned loans can be disbursed');
  }

  loan.status = 'DISBURSED';
  loan.disbursedBy = new Types.ObjectId(request.user!.id);
  loan.disbursedAt = new Date();
  await loan.save();

  response.json({ message: 'Loan disbursed', loan });
}

export async function getCollectionLoans(_request: Request, response: Response): Promise<void> {
  const loans = await LoanModel.find({ status: 'DISBURSED' }).populate('borrower', 'name email').sort({ createdAt: -1 }).lean();
  const enriched = loans.map((loan) => {
    const paid = (loan.payments ?? []).reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
    return { ...loan, remainingBalance: Number((loan.totalRepayment - paid).toFixed(2)) };
  });
  response.json({ loans: enriched });
}

export async function recordPayment(request: Request, response: Response): Promise<void> {
  const loan = await LoanModel.findById(request.params.id);
  if (!loan) {
    throw new HttpError(404, 'Loan not found');
  }
  if (loan.status !== 'DISBURSED') {
    throw new HttpError(400, 'Payments can only be recorded for disbursed loans');
  }

  const { utrNumber, amount, paidOn } = request.body as { utrNumber?: string; amount?: number; paidOn?: string };
  const paymentAmount = Number(amount ?? 0);
  const paymentDate = new Date(String(paidOn ?? ''));

  if (!utrNumber || !utrNumber.trim()) {
    throw new HttpError(400, 'UTR number is required');
  }
  if (loan.payments.some((payment) => payment.utrNumber === utrNumber)) {
    throw new HttpError(409, 'This UTR number has already been used for this loan');
  }
  const existingPayment = await PaymentModel.exists({ utrNumber });
  if (existingPayment) {
    throw new HttpError(409, 'This UTR number already exists');
  }
  if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
    throw new HttpError(400, 'Payment amount must be greater than zero');
  }
  if (Number.isNaN(paymentDate.getTime())) {
    throw new HttpError(400, 'Payment date is required');
  }

  const paidSoFar = loan.payments.reduce((total, payment) => total + payment.amount, 0);
  const outstandingBalance = loan.totalRepayment - paidSoFar;
  if (paymentAmount > outstandingBalance) {
    throw new HttpError(400, 'Payment amount cannot exceed the outstanding balance');
  }

  await PaymentModel.create({ loan: loan._id, utrNumber, amount: paymentAmount, paidOn: paymentDate });
  loan.payments.push({ utrNumber, amount: paymentAmount, paidOn: paymentDate } as never);
  const updatedPaidAmount = paidSoFar + paymentAmount;
  if (updatedPaidAmount >= loan.totalRepayment) {
    loan.status = 'CLOSED';
    loan.closedAt = new Date();
  }

  await loan.save();
  response.status(201).json({
    message: loan.status === 'CLOSED' ? 'Payment recorded and loan closed' : 'Payment recorded',
    loan,
    outstandingBalance: Math.max(0, loan.totalRepayment - updatedPaidAmount)
  });
}
