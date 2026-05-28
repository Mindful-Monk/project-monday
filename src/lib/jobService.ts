/**
 * Shared job management service.
 * Eliminates duplicate lock/validation logic across API routes.
 */

import Job from "@/models/job.model";
import User from "@/models/user.model";
import mongoose from "mongoose";
import dbConnect from "@/dbConnect/dbConnect";

// Concurrent job limits per subscription plan
const CONCURRENT_LIMITS: Record<string, number> = {
  Free: 1,
  Basic: 1,
  Plus: 3,
  Pro: 6,
};

// Stale job timeout — jobs older than this are auto-failed
const STALE_JOB_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Get the max concurrent jobs allowed for a plan.
 */
export function getConcurrentLimit(plan: string): number {
  return CONCURRENT_LIMITS[plan] || 1;
}

/**
 * Count currently active (queued/processing) jobs for a user.
 */
export async function getActiveJobCount(userId: string): Promise<number> {
  await dbConnect();
  return Job.countDocuments({
    userId: new mongoose.Types.ObjectId(userId),
    status: { $in: ["queued", "processing"] },
  });
}

/**
 * Auto-fail stale jobs that have been stuck for too long.
 * This handles edge cases where Inngest crashes without updating the Job.
 */
async function cleanupStaleJobs(userId: string): Promise<void> {
  const staleThreshold = new Date(Date.now() - STALE_JOB_TIMEOUT_MS);

  await Job.updateMany(
    {
      userId: new mongoose.Types.ObjectId(userId),
      status: { $in: ["queued", "processing"] },
      createdAt: { $lt: staleThreshold },
    },
    {
      $set: {
        status: "failed",
        error: "Job timed out. Please try again.",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    }
  );
}

/**
 * Validate that a user has sufficient credits and an active subscription.
 * Returns the user document on success, throws on failure.
 */
export async function validateUserForJob(
  userId: string,
  cost: number,
  skipCreditCheck = false
): Promise<any> {
  await dbConnect();
  const user = await User.findById(userId);
  if (!user) {
    throw new JobValidationError("User not found", 404);
  }

  if (user.subscriptionStatus === "expired") {
    throw new JobValidationError(
      "Subscription expired. Please renew your subscription",
      402
    );
  }

  if (!skipCreditCheck) {
    const totalCredits = (user.credits || 0) + (user.subscriptionCredits || 0);
    if (totalCredits < cost) {
      throw new JobValidationError(
        "Not enough credits. Please buy credits",
        402
      );
    }
  }

  return user;
}

export interface CreateJobResult {
  job: any; // Mongoose document
  user: any;
}

/**
 * Create a new Job document after validating credits and concurrent limits.
 *
 * @throws JobValidationError if validation fails
 */
export async function createJob(
  userId: string,
  type: "generate" | "edit" | "enhance",
  cost: number,
  skipCreditCheck = false
): Promise<CreateJobResult> {
  await dbConnect();

  // 1. Validate user (skip credit check for Free plan weekly-limit generations)
  const user = await validateUserForJob(userId, cost, skipCreditCheck);

  // 2. Cleanup any stale jobs first
  await cleanupStaleJobs(userId);

  // 3. Check concurrent limit
  const userPlan = user.subscriptionPlan || "Free";
  const limit = getConcurrentLimit(userPlan);
  const activeCount = await getActiveJobCount(userId);

  if (activeCount >= limit) {
    const message =
      limit === 1
        ? "Please wait for your current generation to complete before starting another."
        : `You've reached your concurrent generation limit (${limit}). Please wait for a job to complete.`;
    throw new JobValidationError(message, 429);
  }

  // 4. Create the Job document
  const job = await Job.create({
    userId: new mongoose.Types.ObjectId(userId),
    type,
    status: "queued",
    cost,
  });

  return { job, user };
}

/**
 * Custom error class for job validation failures.
 * Includes an HTTP status code for the API response.
 */
export class JobValidationError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "JobValidationError";
    this.statusCode = statusCode;
  }
}
