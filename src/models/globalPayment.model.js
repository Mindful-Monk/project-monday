import mongoose from "mongoose"


const globalPaymentSchema = mongoose.Schema({
    
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID is a required field."]
    },

    productId:{
        type: String,
    },

    recieptId: {
        type: String,
    },

    subscriptionId: {
        type: String,
    },

    paymentStatus: {
        type: String
    },

    creditsAdded: {
        type: Boolean,
        default: false
      },

      credits: {
        type: Number
    },

    paymentAmount: {
        type: Number
    },

    subscriptionStatus:{
        type: String,

    },

    subscriptionPlanId:{
        type: String,
    },
    
    subscriptionEnd:{
        type: String,
        
    },

},{timestamps: true})

const GlobalPayment = mongoose.models.GlobalPayment || mongoose.model('GlobalPayment', globalPaymentSchema);

export default  GlobalPayment