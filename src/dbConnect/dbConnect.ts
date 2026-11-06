import mongoose from 'mongoose';

// Share an in-flight connection across route handlers and development hot reloads.
const databaseGlobal = globalThis as typeof globalThis & {
  mongooseConnectionPromise?: Promise<typeof mongoose>;
};

export default async function dbConnect(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured.');

  const pending = databaseGlobal.mongooseConnectionPromise ??= mongoose.connect(uri);
  try {
    await pending;
  } finally {
    // A failed attempt must not prevent a later request from reconnecting.
    if (databaseGlobal.mongooseConnectionPromise === pending) {
      delete databaseGlobal.mongooseConnectionPromise;
    }
  }
}
