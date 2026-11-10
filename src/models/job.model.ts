import mongoose from "mongoose";
import { isCreditAmount } from '@/lib/credits';

const jobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      index: true,
    },

    type: {
      type: String,
      enum: ["generate", "edit", "enhance"],
      required: [true, "Job type is required"],
    },

    status: {
      type: String,
      enum: ["queued", "processing", "completed", "failed"],
      default: "queued",
    },

    error: {
      type: String,
      default: null,
    },

    result: {
      imageUrl: { type: String },
      compressedUrl: { type: String },
      category: { type: [String] },
      videoTitle: { type: String, maxlength: 120 },
    },

    cost: {
      type: Number,
      required: true,
      validate: isCreditAmount,
    },

    billingState: { type: String, enum: ['legacy', 'reserved', 'settled', 'refunded'], default: 'legacy' },
    reservedSubscriptionCredits: { type: Number, default: 0 },
    reservedCredits: { type: Number, default: 0 },
    reservedSubscriptionRevision: { type: Number, default: 0 },
    costCreditUnits: { type: Number, min: 0, validate: Number.isSafeInteger },
    reservedCreditUnits: { type: Number, min: 0, validate: Number.isSafeInteger },
    reservedSubscriptionCreditUnits: { type: Number, min: 0, validate: Number.isSafeInteger },

    // Auto-cleanup: TTL index deletes completed/failed jobs after 24h
    // Only applies when expiresAt is set (on completion/failure)
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Compound index for fast concurrent job counting
jobSchema.index({ userId: 1, status: 1 });

// TTL index — MongoDB automatically deletes docs when `expiresAt` passes
jobSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Keep development hot reload from silently dropping the reservation fields.
const cached = mongoose.models.Job;
if (cached && !cached.schema.path('billingState')) cached.schema.add({
  billingState: jobSchema.obj.billingState,
  reservedSubscriptionCredits: jobSchema.obj.reservedSubscriptionCredits,
  reservedCredits: jobSchema.obj.reservedCredits,
});
if (cached && !cached.schema.path('reservedSubscriptionRevision')) cached.schema.add({ reservedSubscriptionRevision: jobSchema.obj.reservedSubscriptionRevision });
for (const field of ['costCreditUnits', 'reservedCreditUnits', 'reservedSubscriptionCreditUnits'] as const) {
  if (cached && !cached.schema.path(field)) cached.schema.add({ [field]: jobSchema.obj[field] });
}
// schema.add() alone does not add document property getters to a compiled model.
// Recompile even when paths already exist: an earlier hot reload may have added
// the paths without getters, making a reserved job look uncharged to the worker.
if (cached) cached.recompileSchema();
const Job = cached || mongoose.model("Job", jobSchema);

export default Job;
