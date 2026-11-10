import mongoose from "mongoose"
import { isCreditAmount } from '@/lib/credits';

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email address is required."],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/g,
            "Please provide a valid email address."
        ]
    },

    name: {
        type: String,
        trim: true,
    },

    avatar: {
        type: String,
        trim: true,
        default: 'https://placehold.co/100x100/EBF4FF/76A9FA?text=Neamx'
    },

    credits: {
        type: Number,
        required: [true, 'Credits amount is required.'],
        validate: isCreditAmount,
    },

    subscriptionCredits: {
        type: Number,
        default: 0,
        validate: isCreditAmount,
    },
    // No defaults: missing fields identify legacy balances awaiting their first write.
    creditUnits: { type: Number, min: 0, validate: Number.isSafeInteger },
    subscriptionCreditUnits: { type: Number, min: 0, validate: Number.isSafeInteger },
    subscriptionCreditsRevision: { type: Number, default: 0 },

    imageEditUsed: {
        type: Number,
        required: [true, 'Set a imageEditLimit'],
        default: 0,
    },
    usageLastResetDate: {
        type: Date,
        default: Date.now,
    },

    isSuperUser: {
        type: Boolean,
        default: false
    },

    customerId: {
        type: String,
    },

    subscriptionId: {
        type: String,
    },

    subscriptionStatus: {
        type: String,
    },

    subscriptionPlan: {
        type: String,
    },

    subscriptionEnd: {
        type: Date,
    },

    imageGenerationAnnouncementSeenAt: { type: Date },

}, { timestamps: true })

const cached = mongoose.models.User;
const User = cached || mongoose.model("User", userSchema);
if (!User.schema.path('jobAdmissionRevision')) User.schema.add({ jobAdmissionRevision: { type: Number, default: 0 } });
if (!User.schema.path('subscriptionCreditsRevision')) User.schema.add({ subscriptionCreditsRevision: { type: Number, default: 0 } });
if (!User.schema.path('imageGenerationAnnouncementSeenAt')) User.schema.add({ imageGenerationAnnouncementSeenAt: userSchema.obj.imageGenerationAnnouncementSeenAt });
for (const field of ['creditUnits', 'subscriptionCreditUnits']) {
    if (!User.schema.path(field)) User.schema.add({ [field]: userSchema.obj[field] });
}
if (cached) User.recompileSchema();

export default User
