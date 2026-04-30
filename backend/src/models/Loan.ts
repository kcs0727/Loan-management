import { Schema, model, Types, type InferSchemaType } from 'mongoose';

export const employmentModes = ['SALARIED', 'SELF_EMPLOYED', 'UNEMPLOYED'] as const;
export type EmploymentMode = (typeof employmentModes)[number];

export const loanStatuses = ['DRAFT', 'PENDING', 'SANCTIONED', 'REJECTED', 'DISBURSED', 'CLOSED'] as const;
export type LoanStatus = (typeof loanStatuses)[number];

const paymentSchema = new Schema(
  {
    utrNumber: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    paidOn: { type: Date, required: true }
  },
  { _id: true }
);

const salarySlipSchema = new Schema(
  {
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    uploadedAt: { type: Date, required: true, default: Date.now }
  },
  { _id: false }
);

const loanSchema = new Schema(
  {
    borrower: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    fullName: { type: String, required: true, trim: true },
    pan: { type: String, required: true, uppercase: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    monthlySalary: { type: Number, required: true, min: 0 },
    employmentMode: { type: String, enum: employmentModes, required: true },
    salarySlip: salarySlipSchema,
    principalAmount: { type: Number, required: true, min: 50000, max: 500000 },
    tenureDays: { type: Number, required: true, min: 30, max: 365 },
    annualInterestRate: { type: Number, required: true, default: 12 },
    simpleInterest: { type: Number, required: true },
    totalRepayment: { type: Number, required: true },
    status: { type: String, enum: loanStatuses, default: 'DRAFT' },
    rejectionReason: { type: String },
    sanctionedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    disbursedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    disbursedAt: { type: Date },
    closedAt: { type: Date },
    payments: [paymentSchema]
  },
  { timestamps: true }
);

loanSchema.index({ borrower: 1, status: 1 });

export type LoanDocument = InferSchemaType<typeof loanSchema> & {
  _id: Types.ObjectId;
};

export const LoanModel = model('Loan', loanSchema);
export const PaymentSchema = paymentSchema;
