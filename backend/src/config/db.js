import mongoose from "mongoose";
import logger from "../logger/logger.js";

const connectDB = async() => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URL);

        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        logger.error(`Error: ${error.message}`);
    }
}

export default connectDB;