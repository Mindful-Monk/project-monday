import mongoose from "mongoose"


const transferCreditSchema = mongoose.Schema({

    email:{
        type: String,
         required: [true, "Email address is required."],
         unique: true,
         trim: true,
         lowercase: true,
         match: [
             /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/g,
             "Please provide a valid email address."
         ]},

},{timestamps: true})

const TransferCredit = mongoose.models.TransferCredit || mongoose.model('TransferCredit', transferCreditSchema);

export default  TransferCredit