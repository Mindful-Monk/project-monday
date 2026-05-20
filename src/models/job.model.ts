import mongoose from "mongoose";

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
    },

    cost: {
      type: Number,
      required: true,
    },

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

const Job = mongoose.models.Job || mongoose.model("Job", jobSchema);

export default Job;
