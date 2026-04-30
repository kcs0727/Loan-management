import type { Request, Response } from 'express';
import { LoanModel } from '../models/Loan';
import { UserModel } from '../models/User';
import { calculateAge, normalizePan, PAN_REGEX } from '../utils/validators';
import { calculateSimpleInterest, calculateTotalRepayment } from '../utils/loanMath';
import { HttpError } from '../utils/httpError';
import { uploadSalarySlipToCloudinary } from '../utils/cloudinary';

type BorrowerProfileSnapshot = {
    fullName: string;
    pan: string;
    dateOfBirth: Date;
    monthlySalary: number;
    employmentMode: 'SALARIED' | 'SELF_EMPLOYED' | 'UNEMPLOYED';
};

function validateBorrowerProfile(body: Record<string, unknown>): {
    fullName: string;
    pan: string;
    dateOfBirth: Date;
    monthlySalary: number;
    employmentMode: 'SALARIED' | 'SELF_EMPLOYED' | 'UNEMPLOYED';
} {
    const fullName = String(body.fullName ?? '').trim();
    const pan = normalizePan(String(body.pan ?? ''));
    const dateOfBirth = new Date(String(body.dateOfBirth ?? ''));
    const monthlySalary = Number(body.monthlySalary ?? 0);
    const employmentMode = String(body.employmentMode ?? '') as 'SALARIED' | 'SELF_EMPLOYED' | 'UNEMPLOYED';

    const errors: string[] = [];
    if (!fullName) {
        errors.push('Full name is required');
    }
    if (!PAN_REGEX.test(pan)) {
        errors.push('PAN must match the format AAAAA9999A');
    }
    if (Number.isNaN(dateOfBirth.getTime())) {
        errors.push('Date of birth is required');
    }
    if (Number.isNaN(monthlySalary) || monthlySalary <= 0) {
        errors.push('Monthly salary must be a valid number');
    }
    if (!['SALARIED', 'SELF_EMPLOYED', 'UNEMPLOYED'].includes(employmentMode)) {
        errors.push('Employment mode is invalid');
    }

    if (errors.length > 0) {
        throw new HttpError(400, 'Validation failed', errors);
    }

    const age = calculateAge(dateOfBirth);
    if (age < 23 || age > 50) {
        throw new HttpError(400, 'Applicant age must be between 23 and 50');
    }
    if (monthlySalary < 25000) {
        throw new HttpError(400, 'Monthly salary must be at least 25,000');
    }
    if (employmentMode === 'UNEMPLOYED') {
        throw new HttpError(400, 'Unemployed applicants are not eligible');
    }

    return { fullName, pan, dateOfBirth, monthlySalary, employmentMode };
}

function requireBorrowerProfile(profile: unknown): BorrowerProfileSnapshot {
    const borrowerProfile = profile as Partial<BorrowerProfileSnapshot> | null | undefined;

    if (
        !borrowerProfile ||
        !borrowerProfile.fullName ||
        !borrowerProfile.pan ||
        !borrowerProfile.dateOfBirth ||
        typeof borrowerProfile.monthlySalary !== 'number' ||
        !borrowerProfile.employmentMode
    ) {
        throw new HttpError(400, 'Complete personal details before continuing');
    }

    return borrowerProfile as BorrowerProfileSnapshot;
}

export async function updateProfile(request: Request, response: Response): Promise<void> {
    const profile = validateBorrowerProfile(request.body as Record<string, unknown>);
    const user = await UserModel.findById(request.user?.id);

    if (!user) {
        throw new HttpError(404, 'User not found');
    }

    user.borrowerProfile = profile;
    await user.save();

    response.json({ message: 'Profile saved', profile });
}

export async function uploadSalarySlip(request: Request, response: Response): Promise<void> {
    if (!request.file) {
        throw new HttpError(400, 'Salary slip file is required');
    }

    const userId = request.user?.id;
    if (!userId) {
        throw new HttpError(401, 'Authentication required');
    }

    const user = await UserModel.findById(userId);
    if (!user) {
        throw new HttpError(404, 'User not found');
    }

    const borrowerProfile = requireBorrowerProfile(user.borrowerProfile);
    const cloudinaryUpload = await uploadSalarySlipToCloudinary(request.file);

    // Store salary slip in user's borrower profile
    if (!user.borrowerProfile) {
        user.borrowerProfile = {};
    }
    user.borrowerProfile.salarySlip = {
        url: cloudinaryUpload.secure_url,
        publicId: cloudinaryUpload.public_id,
        originalName: request.file.originalname,
        uploadedAt: new Date()
    };
    await user.save();

    response.json({
        message: 'Salary slip uploaded',
        salarySlip: {
            originalName: request.file.originalname,
            url: cloudinaryUpload.secure_url
        }
    });
}

export async function applyForLoan(request: Request, response: Response): Promise<void> {
    const principalAmount = Number(request.body.principalAmount ?? 0);
    const tenureDays = Number(request.body.tenureDays ?? 0);

    if (principalAmount < 50000 || principalAmount > 500000) {
        throw new HttpError(400, 'Loan amount must be between 50,000 and 5,00,000');
    }
    if (tenureDays < 30 || tenureDays > 365) {
        throw new HttpError(400, 'Tenure must be between 30 and 365 days');
    }

    const userId = request.user?.id;
    if (!userId) {
        throw new HttpError(401, 'Authentication required');
    }

    const user = await UserModel.findById(userId);
    if (!user) {
        throw new HttpError(404, 'User not found');
    }

    const borrowerProfile = requireBorrowerProfile(user.borrowerProfile);

    // Check that salary slip is uploaded
    if (!user.borrowerProfile?.salarySlip?.url || !user.borrowerProfile?.salarySlip?.publicId) {
        throw new HttpError(400, 'Upload a salary slip before applying');
    }

    // Prevent duplicate active applications
    const active = await LoanModel.findOne({ borrower: user._id, status: { $in: ['PENDING', 'SANCTIONED', 'DISBURSED'] } });
    if (active) {
        throw new HttpError(400, 'You already have an active application');
    }

    // Create NEW loan from borrower profile
    const totalRepaymentRaw = calculateTotalRepayment(principalAmount, 12, tenureDays);
    const totalRepayment = Number(totalRepaymentRaw.toFixed(2));

    const loan = await LoanModel.create({
        borrower: user._id,
        fullName: borrowerProfile.fullName,
        pan: borrowerProfile.pan,
        dateOfBirth: borrowerProfile.dateOfBirth,
        monthlySalary: borrowerProfile.monthlySalary,
        employmentMode: borrowerProfile.employmentMode,
        salarySlip: {
            originalName: user.borrowerProfile.salarySlip.originalName || 'salary_slip',
            mimeType: 'application/pdf',
            size: 0,
            url: user.borrowerProfile.salarySlip.url,
            publicId: user.borrowerProfile.salarySlip.publicId,
            uploadedAt: user.borrowerProfile.salarySlip.uploadedAt || new Date()
        },
        principalAmount,
        tenureDays,
        annualInterestRate: 12,
        simpleInterest: calculateSimpleInterest(principalAmount, 12, tenureDays),
        totalRepayment,
        status: 'PENDING'
    });

    response.status(201).json({
        message: 'Loan application submitted',
        loan
    });
}

export async function getApplication(request: Request, response: Response): Promise<void> {
    const userId = request.user?.id;
    if (!userId) {
        throw new HttpError(401, 'Authentication required');
    }

    const user = await UserModel.findById(userId).lean();
    const loan = await LoanModel.findOne({ borrower: userId }).sort({ createdAt: -1 }).lean();

    // compute remaining balance if loan present
    let loanWithBalance = null as any;
    if (loan) {
        const paid = (loan.payments ?? []).reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
        loanWithBalance = { ...loan, remainingBalance: Number((loan.totalRepayment - paid).toFixed(2)) };
    }

    response.json({
        loan: loanWithBalance ?? null,
        borrowerProfile: user?.borrowerProfile ?? null
    });
}

export async function getLoans(request: Request, response: Response): Promise<void> {
    const userId = request.user?.id;
    if (!userId) {
        throw new HttpError(401, 'Authentication required');
    }

    const loans = await LoanModel.find({ borrower: userId }).sort({ createdAt: -1 }).lean();
    const enriched = loans.map((loan) => {
        const paid = (loan.payments ?? []).reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
        return { ...loan, remainingBalance: Number((loan.totalRepayment - paid).toFixed(2)) };
    });

    response.json({ loans: enriched });
}
