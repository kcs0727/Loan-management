import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { salarySlipUpload } from '../middleware/upload';
import { login, logout, me, register } from '../controllers/authController';
import { applyForLoan, getApplication, updateProfile, uploadSalarySlip, getLoans } from '../controllers/borrowerController';
import {
    decideSanction,
    disburseLoan,
    getCollectionLoans,
    getDisbursementLoans,
    getSalesLeads,
    getSanctionLoans,
    recordPayment
} from '../controllers/dashboardController';
import { asyncHandler } from '../utils/asyncHandler';

export const router = Router();

router.post('/auth/register', asyncHandler(register));
router.post('/auth/login', asyncHandler(login));
router.post('/auth/logout', asyncHandler(logout));
router.get('/auth/me', authenticate, asyncHandler(me));

router.patch('/borrower/profile', authenticate, authorize('BORROWER'), asyncHandler(updateProfile));
router.post('/borrower/salary-slip', authenticate, authorize('BORROWER'), salarySlipUpload.single('salarySlip'), asyncHandler(uploadSalarySlip));
router.post('/borrower/apply', authenticate, authorize('BORROWER'), asyncHandler(applyForLoan));
router.get('/borrower/application', authenticate, authorize('BORROWER'), asyncHandler(getApplication));
router.get('/borrower/loans', authenticate, authorize('BORROWER'), asyncHandler(getLoans));

router.get('/dashboard/sales/leads', authenticate, authorize('ADMIN', 'SALES'), asyncHandler(getSalesLeads));
router.get('/dashboard/sanction/loans', authenticate, authorize('ADMIN', 'SANCTION'), asyncHandler(getSanctionLoans));
router.patch('/dashboard/sanction/loans/:id/decision', authenticate, authorize('ADMIN', 'SANCTION'), asyncHandler(decideSanction));
router.get('/dashboard/disbursement/loans', authenticate, authorize('ADMIN', 'DISBURSEMENT'), asyncHandler(getDisbursementLoans));
router.patch('/dashboard/disbursement/loans/:id/disburse', authenticate, authorize('ADMIN', 'DISBURSEMENT'), asyncHandler(disburseLoan));
router.get('/dashboard/collection/loans', authenticate, authorize('ADMIN', 'COLLECTION'), asyncHandler(getCollectionLoans));
router.post('/dashboard/collection/loans/:id/payments', authenticate, authorize('ADMIN', 'COLLECTION'), asyncHandler(recordPayment));
