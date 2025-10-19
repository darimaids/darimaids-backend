import mongoose from "mongoose";


const initializedServiceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    services: {
        type: String,
    },
    cleaners: {
        type: Number,
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    addons: {
        type: String,
    },
    bookingReference: {
        type: String,
        required: true
    },
    frequency: {
        type: String,
        required: true
    },
    specialInstructions: {
        type: String,
    },
    address: {
        type: String,
        required: true
    },
    serviceType: {
        type: String
    },
    charge: {       
        type: Number,
        required: true
    },
    status: {
        type: String,
    }
},
{
    timestamps: true,
});


export default mongoose.model("InitializedBooking", initializedServiceSchema);