import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../config/db';
import { LoanModel } from '../models/Loan';
import { PaymentModel } from '../models/Payment';
import { UserModel } from '../models/User';
import { calculateSimpleInterest, calculateTotalRepayment } from '../utils/loanMath';

const seedUsers = [
  { name: 'Admin User', email: 'admin@loan.local', role: 'ADMIN' },
  { name: 'Sales User', email: 'sales@loan.local', role: 'SALES' },
  { name: 'Sanction User', email: 'sanction@loan.local', role: 'SANCTION' },
  { name: 'Disbursement User', email: 'disbursement@loan.local', role: 'DISBURSEMENT' },
  { name: 'Collection User', email: 'collection@loan.local', role: 'COLLECTION' },
  { name: 'Borrower User', email: 'borrower@loan.local', role: 'BORROWER' }
] as const;

async function seed() {
  await connectDb();
  const passwordHash = await bcrypt.hash('Password@123', 12);

  await Promise.all(
    seedUsers.map((user) =>
      UserModel.updateOne(
        { email: user.email },
        { $set: { name: user.name, email: user.email, role: user.role, passwordHash, isActive: true } },
        { upsert: true }
      )
    )
  );

  const borrower = await UserModel.findOne({ email: 'borrower@loan.local' });
  if (borrower) {
    borrower.borrowerProfile = {
      fullName: 'Borrower User',
      pan: 'ABCDE1234F',
      dateOfBirth: new Date('1995-05-01'),
      monthlySalary: 50000,
      employmentMode: 'SALARIED'
    };
    await borrower.save();

    const existingLoans = await LoanModel.countDocuments({ borrower: borrower._id });
    if (existingLoans === 0) {
      const disbursedLoan = await LoanModel.create({
        borrower: borrower._id,
        fullName: 'Borrower User',
        pan: 'ABCDE1234F',
        dateOfBirth: new Date('1995-05-01'),
        monthlySalary: 50000,
        employmentMode: 'SALARIED',
        principalAmount: 100000,
        tenureDays: 120,
        annualInterestRate: 12,
        simpleInterest: calculateSimpleInterest(100000, 12, 120),
        totalRepayment: calculateTotalRepayment(100000, 12, 120),
        status: 'PENDING'
      });

      await LoanModel.create({
        borrower: borrower._id,
        fullName: 'Borrower User',
        pan: 'ABCDE1234F',
        dateOfBirth: new Date('1995-05-01'),
        monthlySalary: 50000,
        employmentMode: 'SALARIED',
        principalAmount: 150000,
        tenureDays: 180,
        annualInterestRate: 12,
        simpleInterest: calculateSimpleInterest(150000, 12, 180),
        totalRepayment: calculateTotalRepayment(150000, 12, 180),
        status: 'SANCTIONED'
      });

      await LoanModel.create({
        borrower: borrower._id,
        fullName: 'Borrower User',
        pan: 'ABCDE1234F',
        dateOfBirth: new Date('1995-05-01'),
        monthlySalary: 50000,
        employmentMode: 'SALARIED',
        principalAmount: 200000,
        tenureDays: 240,
        annualInterestRate: 12,
        simpleInterest: calculateSimpleInterest(200000, 12, 240),
        totalRepayment: calculateTotalRepayment(200000, 12, 240),
        status: 'DISBURSED',
        payments: [
          {
            utrNumber: 'UTR1234567890',
            amount: 1000,
            paidOn: new Date()
          }
        ]
      });

      await PaymentModel.create({
        loan: disbursedLoan._id,
        utrNumber: 'UTR1234567890',
        amount: 1000,
        paidOn: new Date()
      });
    }
  }

  console.log('Seed complete');
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
  });
