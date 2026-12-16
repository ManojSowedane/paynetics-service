import mongoose from "mongoose";
import env from "../config/config.js";
import logger from "../shared/winstonLogging.js";

const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);

    logger.info("MongoDB connected", {
      database: mongoose.connection.name,
    });
  } catch (error) {
    logger.error("MongoDB connection failed", {
      message: error.message,
    });

    throw error;
  }
};

export default connectDB;
