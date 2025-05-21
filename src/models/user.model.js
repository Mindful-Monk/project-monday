import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    email:{
        type: String,
        required: [true, "Please provide an email"],
        unique: true,
        match: [/[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/g, "please use a valid email address"]
    },
    name:{
        type: String
    },
    avatar:{
        type: String
    },
    credits:{
        type: Number,
        required: true
    },
    subscribed:{
        type: Boolean,
    },
    subscriptionType:{
        type: String
    }
})

const User = mongoose.models.users || mongoose.model("users", userSchema)

export default User