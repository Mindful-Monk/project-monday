import mongoose, { type ClientSession } from 'mongoose';
import dbConnect from '@/dbConnect/dbConnect';

/** Requires a MongoDB replica set (including Atlas) or sharded cluster. */
export async function withDatabaseTransaction<T>(action: (session: ClientSession) => Promise<T>): Promise<T> {
  await dbConnect();
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => { result = await action(session); }, {
      readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' },
    });
    return result;
  } finally { await session.endSession(); }
}
