import mongoose from "mongoose"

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
    },

    extraCredits: {
        type: Number,
        default: 0
    },

    subscription_status: {
        type: String,
        default: "yet"
    },

    subscriptionType: {
        type: String,
        default: "Free"
    },

    customerId: {
        type: String
    },

    trial_status: {
        type: String,
        default: "yet"
    },

    trial_start_time: {
        type: Date
    },

    trial_end_time: {
        type: Date
    },

    subscription_start_time: {
        type: Date
    },

    subscription_end_time: {
        type: Date
    },

    isSuperUser: {
        type: Boolean,
        default: false
    },

}, { timestamps: true })

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User