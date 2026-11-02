/** Transactional job admission, credit reservations, and terminal settlement. */
import Job from '@/models/job.model';
import User from '@/models/user.model';
import mongoose, { type ClientSession } from 'mongoose';
import dbConnect from '@/dbConnect/dbConnect';
import { withDatabaseTransaction as transaction } from './databaseTransaction';
import { humanizeError } from './humanizeError';
import { getDailyToolLimit, toolLimitMessage, toolUsage } from './toolUsage';

const CONCURRENT_LIMITS: Record<string, number> = { Free: 1, Basic: 1, Plus: 3, Pro: 6 };
// Allow long provider calls to finish before treating an abandoned job as failed.
const STALE_JOB_TIMEOUT_MS = 30 * 60 * 1000;
const JOB_RETENTION_MS = 24 * 60 * 60 * 1000;

export class JobValidationError extends Error {
  constructor(message: string, public statusCode: number) {
    super(message);
    this.name = 'JobValidationError';
  }
}

export function getConcurrentLimit(plan: string): number { return CONCURRENT_LIMITS[plan] || 1; }

function checkCost(cost: number) {
  if (!Number.isSafeInteger(cost) || cost <= 0) throw new JobValidationError('Invalid job cost.', 400);
}

function validateUser(user: any, cost: number) {
  if (!user) throw new JobValidationError('User not found', 404);
  if (user.subscriptionStatus === 'expired') throw new JobValidationError('Subscription expired. Please renew your subscription', 402);
  if ((user.credits || 0) + (user.subscriptionCredits || 0) < cost) throw new JobValidationError('Not enough credits. Please buy credits', 402);
}

export async function validateUserForJob(userId: string, cost: number): Promise<any> {
  checkCost(cost);
  await dbConnect();
  const user = await User.findById(userId);
  validateUser(user, cost);
  return user;
}

export async function getActiveJobCount(userId: string): Promise<number> {
  await dbConnect();
  return Job.countDocuments({ userId: new mongoose.Types.ObjectId(userId), status: { $in: ['queued', 'processing'] } });
}

async function reserveBalance(user: any, cost: number, session: ClientSession) {
  checkCost(cost);
  validateUser(user, cost);
  const subscriptionCredits = Math.min(Math.max(0, user.subscriptionCredits || 0), cost);
  const credits = cost - subscriptionCredits;
  // This user write also prevents two transactions admitting jobs from the same
  // stale active-job count. A write conflict retries the entire admission.
  await User.updateOne({ _id: user._id }, { $inc: { subscriptionCredits: -subscriptionCredits, credits: -credits } }, { session });
  return { reservedSubscriptionCredits: subscriptionCredits, reservedCredits: credits, reservedSubscriptionRevision: user.subscriptionCreditsRevision || 0 };
}

export function isStaleJob(job: { status: string; updatedAt?: Date; createdAt: Date }): boolean {
  return ['queued', 'processing'].includes(job.status) && new Date(job.updatedAt || job.createdAt).getTime() < Date.now() - STALE_JOB_TIMEOUT_MS;
}

async function cleanupStaleJobs(userId: string) {
  const stale = await Job.find({ userId, status: { $in: ['queued', 'processing'] }, updatedAt: { $lt: new Date(Date.now() - STALE_JOB_TIMEOUT_MS) } }).select('_id');
  for (const job of stale) await failJob(job._id.toString(), 'Job timed out. Please try again.', true);
}

export interface CreateJobResult { job: any; user: any; }

export async function createJob(userId: string, type: 'generate' | 'edit' | 'enhance', cost: number): Promise<CreateJobResult> {
  if (type === 'enhance') throw new JobValidationError('Image enhancement is no longer available.', 410);
  checkCost(cost);
  await dbConnect();
  // Recover abandoned reservations before checking the available balance.
  await cleanupStaleJobs(userId);
  return transaction(async session => {
    const user = await User.findById(userId, null, { session });
    validateUser(user, cost);
    const limit = getConcurrentLimit(user.subscriptionPlan || 'Free');
    const count = await Job.countDocuments({ userId, status: { $in: ['queued', 'processing'] } }).session(session);
    if (count >= limit) throw new JobValidationError(limit === 1
      ? 'Please wait for your current generation to complete before starting another.'
      : `You've reached your concurrent generation limit (${limit}). Please wait for a job to complete.`, 429);
    const reservation = await reserveBalance(user, cost, session);
    const [job] = await Job.create([{ userId: new mongoose.Types.ObjectId(userId), type, status: 'queued', cost, billingState: 'reserved', ...reservation }], { session });
    return { job, user };
  });
}

/** Also handles older queued jobs that were created before reservations existed. */
async function ensureReservation(jobId: string, userId: string, processing: boolean) {
  return transaction(async session => {
    const job = await Job.findById(jobId, null, { session });
    if (!job || job.userId.toString() !== userId) throw new JobValidationError('Job not found', 404);
    if (job.status === 'completed') return false;
    if (job.status === 'failed') throw new JobValidationError('This job has already ended. Please start a new request.', 409);
    const update: Record<string, unknown> = processing ? { status: 'processing' } : {};
    if (!job.billingState || job.billingState === 'legacy') {
      const user = await User.findById(userId, null, { session });
      Object.assign(update, await reserveBalance(user, job.cost, session), { billingState: 'reserved' });
    }
    if (Object.keys(update).length) await Job.updateOne({ _id: job._id }, { $set: update }, { session });
    return true;
  });
}

export async function startJob(jobId: string, userId: string) { return ensureReservation(jobId, userId, true); }
export async function ensureJobCredits(jobId: string, userId: string) { return ensureReservation(jobId, userId, false); }

export interface JobResult { imageUrl: string; compressedUrl?: string; category?: string[]; videoTitle?: string; }
export async function completeJob(jobId: string, result: JobResult) {
  return transaction(async session => {
    const job = await Job.findById(jobId, null, { session });
    if (!job) throw new JobValidationError('Job not found', 404);
    if (job.status === 'completed') return;
    if (job.status === 'failed') throw new JobValidationError('This job has already ended.', 409);
    // The old Inngest deduct-credits checkpoint may already have run before the
    // deployment. Do not charge an older job again when that checkpoint is replayed.
    await Job.updateOne({ _id: job._id }, { $set: { status: 'completed', billingState: 'settled', result, expiresAt: new Date(Date.now() + JOB_RETENTION_MS) } }, { session });
  });
}

/** Atomic and idempotent: a completed job can never be failed or refunded. */
export async function failJob(jobId: string, error: unknown, onlyIfStale = false) {
  const message = humanizeError(error);
  return transaction(async session => {
    const job = await Job.findById(jobId, null, { session });
    if (!job || job.status === 'completed') return;
    if (onlyIfStale && !isStaleJob(job)) return;
    const reserved = job.billingState === 'reserved';
    if (job.status === 'failed' && !reserved) return;
    if (reserved) {
      const user = await User.findById(job.userId, null, { session });
      // A renewal/expiry replaces the subscription pool. Do not resurrect credits
      // from that previous pool; purchased credits are always returned.
      const currentPool = (user?.subscriptionCreditsRevision || 0) === (job.reservedSubscriptionRevision || 0);
      await User.updateOne({ _id: job.userId }, { $inc: { subscriptionCredits: currentPool ? job.reservedSubscriptionCredits || 0 : 0, credits: job.reservedCredits || 0 } }, { session });
    }
    await Job.updateOne({ _id: job._id }, { $set: { status: 'failed', error: message, ...(reserved ? { billingState: 'refunded' } : {}), expiresAt: new Date(Date.now() + JOB_RETENTION_MS) } }, { session });
  });
}

/** Settle a successful title/keyword request using the current daily allowance. */
export function assertToolAllowance(user: any, dailyLimit = getDailyToolLimit()) {
  if (!user) throw new JobValidationError('User not found. Sign in again to continue.', 404);
  if (user.subscriptionStatus === 'expired') throw new JobValidationError('Your subscription has expired. Renew your plan to continue.', 402);
  if (!toolUsage(user, dailyLimit).isFree && (user.credits || 0) + (user.subscriptionCredits || 0) < 1) throw new JobValidationError(toolLimitMessage(dailyLimit), 402);
}
export async function consumeToolUse(userId: string, dailyLimit = getDailyToolLimit()) {
  return transaction(async session => {
    const user = await User.findById(userId, null, { session });
    assertToolAllowance(user, dailyLimit);
    const now = new Date();
    const usage = toolUsage(user, dailyLimit, now);
    if (usage.isFree) {
      await User.updateOne({ _id: user._id }, { $set: { imageEditUsed: usage.used + 1, usageLastResetDate: now } }, { session });
    } else {
      if ((user.credits || 0) + (user.subscriptionCredits || 0) < 1) throw new JobValidationError(toolLimitMessage(dailyLimit), 402);
      await reserveBalance(user, 1, session);
    }
  });
}
