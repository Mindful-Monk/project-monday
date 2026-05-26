import mongoose from "mongoose";

const styleSchema = new mongoose.Schema(
    {
        creatorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Creator ID is required"],
            index: true,
        },

        name: {
            type: String,
            required: [true, "Style name is required"],
            trim: true,
            maxlength: [80, "Style name must not exceed 80 characters"],
        },

        description: {
            type: String,
            required: [true, "Style description is required"],
            trim: true,
            maxlength: [3000, "Description must not exceed 3000 characters"],
        },

        /** All images the user uploaded when creating the style (5–10).
         *  The first 3 are used as AI reference examples during generation. */
        allImages: {
            type: [String],
            default: [],
        },

        /** Single image displayed in the style picker card */
        previewUrl: {
            type: String,
            required: [true, "Preview image is required"],
        },

        /** Whether other users can see and use this style */
        isPublic: {
            type: Boolean,
            default: false,
            index: true,
        },

        tags: {
            type: [String],
            default: [],
        },

        category: {
            type: String,
            default: "",
        },

        likeCount: {
            type: Number,
            default: 0,
        },

        /** User IDs who have liked/favorited this style */
        likedBy: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: "User",
            default: [],
            index: false,
        },
    },
    { timestamps: true }
);

// Compound indexes for common query patterns
styleSchema.index({ creatorId: 1, createdAt: -1 });
styleSchema.index({ isPublic: 1, likeCount: -1, createdAt: -1 });

// Always delete cached model so schema changes (e.g. new fields) are picked up
// on Next.js hot-reload. Safe in production — module is evaluated once per process.
delete (mongoose.models as any).Style;
const Style = mongoose.model("Style", styleSchema);

export default Style;
