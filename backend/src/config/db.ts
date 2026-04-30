import mongoose from 'mongoose';
import { env } from './env';

async function dropLegacyLoanPaymentsIndex(): Promise<void> {
  const db = mongoose.connection.db;
  if (!db) {
    return;
  }

  const loansCollection = db.collection('loans');
  const indexes = await loansCollection.indexes();
  const legacyIndex = indexes.find((index) => index.name === 'payments.utrNumber_1' && index.unique === true);

  if (legacyIndex) {
    await loansCollection.dropIndex('payments.utrNumber_1');
  }
}

export async function connectDb(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  await mongoose.connect(env.mongoUri);
  await dropLegacyLoanPaymentsIndex();
}
