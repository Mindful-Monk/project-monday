import mongoose from "mongoose"
import { isCreditAmount } from '@/lib/credits';


const indianPaymentSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID is a required field."]
    },

    orderId:{
        type: String,
        required: [true, "Order Id is a required field."],
    },

    payment_status:{
        type: String
    },

    payment_amount:{
        type: Number,
    },

    order_amount: {
        type: Number
    },

    credits:{
        type: Number,
        validate: isCreditAmount,
    },

    creditsAdded: {
        type: Boolean,
        default: false
      },

    payment_time:{
        type: Date
    },



},{timestamps: true})

const IndianPayment = mongoose.models.IndianPayment || mongoose.model('IndianPayment', indianPaymentSchema);

export default  IndianPayment
