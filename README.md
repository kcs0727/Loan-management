# Loan Management System

A full-stack lending platform with a borrower portal and an operations dashboard.

## Structure

- `frontend/` - Next.js App Router + TypeScript + Tailwind CSS borrower portal and role-aware dashboard UI
- `backend/` - Node.js + Express.js + TypeScript API with MongoDB, Mongoose, JWT, and bcrypt

## Core Design Decisions

- BRE runs on the server and is mirrored on the client for UX only. The server is the source of truth.
- PAN validation uses the standard Indian PAN pattern: `^[A-Z]{5}[0-9]{4}[A-Z]$`.
- Unauthorized requests return `401` when unauthenticated and `403` when authenticated but forbidden.
- Roles are stored as a strict enum: `ADMIN`, `SALES`, `SANCTION`, `DISBURSEMENT`, `COLLECTION`, `BORROWER`.
- Borrowers only access the portal. Executive roles only access their assigned dashboard modules. Admin can access everything.
- Loan status flow:
  - `PENDING` - borrower applied
  - `SANCTIONED` - sanction approved
  - `REJECTED` - sanction rejected with a reason
  - `DISBURSED` - funds released
  - `CLOSED` - repayment complete
- Payments are tracked against disbursed loans. The outstanding balance is computed as `totalRepayment - sum(payments.amount)`.
- UTR numbers are unique across all payments.

## Seeded Accounts

All seeded accounts use the password `Password@123`.

- `admin@loan.local` - `ADMIN`
- `sales@loan.local` - `SALES`
- `sanction@loan.local` - `SANCTION`
- `disbursement@loan.local` - `DISBURSEMENT`
- `collection@loan.local` - `COLLECTION`
- `borrower@loan.local` - `BORROWER`

## Suggested API Surface

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `PATCH /api/borrower/profile`
- `POST /api/borrower/salary-slip`
- `POST /api/borrower/apply`
- `GET /api/borrower/application`
- `GET /api/dashboard/sales/leads`
- `GET /api/dashboard/sanction/loans`
- `PATCH /api/dashboard/sanction/loans/:id/decision`
- `GET /api/dashboard/disbursement/loans`
- `PATCH /api/dashboard/disbursement/loans/:id/disburse`
- `GET /api/dashboard/collection/loans`
- `POST /api/dashboard/collection/loans/:id/payments`

## Local Setup

### Prerequisites

1. **Node.js** (v18+) — already installed
2. **MongoDB** — must be running locally or accessible via the `MONGODB_URI` in backend/.env
   - Default: `mongodb://127.0.0.1:27017/loan-management`
   - On Windows, you can use MongoDB Community Server, Docker, or a cloud instance like MongoDB Atlas

### Installation & Running

1. **Dependencies are already installed** (via npm install in each folder).

2. **Configure environment variables:**
   - Backend: Copy/edit `backend/.env.example` → `backend/.env` (already done with defaults)
   - Frontend: Copy/edit `frontend/.env.example` → `frontend/.env.local` (already done with defaults)

3. **Ensure MongoDB is running:**
   - If using local MongoDB: start `mongod` or your MongoDB service
   - If using cloud MongoDB (Atlas): update `MONGODB_URI` in `backend/.env`

4. **Seed the database** (optional but recommended to test all roles):
   ```bash
   cd backend
   npm run seed
   ```

5. **Start both apps** (in separate terminals):
   - **Frontend**: `cd frontend && npx next dev` (runs on http://localhost:3000)
   - **Backend**: `cd backend && npm run dev` (runs on http://localhost:4000)
