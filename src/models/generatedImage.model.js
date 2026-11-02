import mongoose from "mongoose"


const generatedImageSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID is a required field."]
    },

    videoTitle: {
        type: String,
        trim: true,
    },

    suggestedVideoTitle: {
        type: String,
        trim: true,
        maxlength: 120,
    },

    isTextOnThumbnail: {
        type: String
    },

    textOnThumbnail: {
        type: String,
        trim: true,
    },

    includePerson: {
        type: String
    },

    style: {
        type: String
    },

    aspectRatio: {
        type: String
    },

    customInstruction: {
        type: String,
        trim: true,
    },

    modelVersion: {
        type: String,
        default: "1"
    },

    url: {
        type: String,
        required: [true, "Image URL is a required field."],
        match: [/^(ftp|http|https):\/\/[^ "]+$/, 'Please fill a valid URL'],
        trim: true,
    },

    compressedUrl: {
        type: String,
        match: [/^(ftp|http|https):\/\/[^ "]+$/, 'Please fill a valid URL for compressed image'],
        trim: true,
    },

    isPrivate: {
        type: Boolean,
        default: false,
    },

    showInExplore: {
        type: Boolean,
        default: false,
    },

    category: {
        type: [String],
        default: ["all"]
    },

    // Deprecated: previously set true for Free-plan weekly-limit generations (no credits deducted).
    // Kept for backward-compat with existing documents; no longer written by new generations.
    isFreeGeneration: {
        type: Boolean,
        default: false,
    },

    // Admin-controlled pin order. 0 = unpinned; higher = appears earlier in explore feed.
    pinnedOrder: {
        type: Number,
        default: 0,
    },

    // Users who liked this image — stored as ObjectId refs for integrity.
    likedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],

}, { timestamps: true })

const GeneratedImage = mongoose.models.GeneratedImage || mongoose.model('GeneratedImage', generatedImageSchema);

export default GeneratedImage