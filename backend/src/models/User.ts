import { Schema, model, type InferSchemaType, Types } from 'mongoose';

export const roleValues = ['ADMIN', 'SALES', 'SANCTION', 'DISBURSEMENT', 'COLLECTION', 'BORROWER'] as const;
export type Role = (typeof roleValues)[number];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: roleValues, required: true },
    phone: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    borrowerProfile: {
      fullName: { type: String, trim: true },
      pan: { type: String, uppercase: true, trim: true },
      dateOfBirth: { type: Date },
      monthlySalary: { type: Number },
      employmentMode: { type: String, enum: ['SALARIED', 'SELF_EMPLOYED', 'UNEMPLOYED'] },
      salarySlip: {
        url: { type: String },
        publicId: { type: String },
        originalName: { type: String },
        uploadedAt: { type: Date }
      }
    }
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: Types.ObjectId;
};

export const UserModel = model('User', userSchema);
