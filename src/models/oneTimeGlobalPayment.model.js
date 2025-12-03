import mongoose from "mongoose"


const oneTimeGlobalPaymentSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID is a required field."]
    },
    productId: {
        type: String,
    },
    recieptId: {
        type: String,
    },
    paymentStatus: {
        type: String
    },
    creditsAdded: {
        type: Boolean
    },
    credits: {
        type: Number
    },
    paymentAmount: {
        type: Number
    },

}, { timestamps: true })

const OneTimeGlobalPayment = mongoose.models.OneTimeGlobalPayment || mongoose.model('OneTimeGlobalPayment', oneTimeGlobalPaymentSchema);

export default OneTimeGlobalPayment