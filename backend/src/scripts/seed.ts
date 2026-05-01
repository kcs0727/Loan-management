import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../config/db';
import { UserModel } from '../models/User';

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

    console.log('Users seeded successfully');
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
