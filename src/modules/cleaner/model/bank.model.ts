import mongoose from "mongoose";


const bankSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    bankName: {
        type: String,
        required: true
    },
    accountName: {
        type: String,
        required: true
    },
    accountNumber: {
        type: Number,
        required: true
    }
},
{
    timestamps: true
});


export default mongoose.model("Bank", bankSchema);