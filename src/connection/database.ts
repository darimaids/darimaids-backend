import mongoose from "mongoose";


const connectDB = async ()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URL as string);
        console.log("Database connected successfully");
    } catch (error: any) {
        console.log("Database connection failed:", error.message);
    }
}

export default connectDB;