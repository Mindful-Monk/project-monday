import mongoose from "mongoose"


const globalPaymentSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID is a required field."]
    },

    customerId:{
        type: String,
    },

    subscription_status:{
        type: String
    },

    subscription_type:{
        type: String
    },

    trial_status:{
        type: String,
    },

    payment_status:{
        type: String,
    },

    amount: {
        type: Number
    },

    creditsAdded: {
        type: Boolean,
        default: false
      },

    trial_start_time:{
        type: Date
    },

    trial_end_time:{
        type: Date
    },

    subscription_start_time:{
        type: Date
    },

    subscription_end_time:{
        type: Date
    },


},{timestamps: true})

const GlobalPayment = mongoose.models.GlobalPayment || mongoose.model('GlobalPayment', globalPaymentSchema);

export default  GlobalPayment