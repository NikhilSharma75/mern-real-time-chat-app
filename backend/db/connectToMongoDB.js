import mongoose from "mongoose";
import { env } from "../config/env.js";

const connectToMongoDB = async () => {
	try {
		await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
		console.log("Connected to MongoDB");
	} catch (error) {
		console.error("Error connecting to MongoDB:", error.message);
		process.exit(1);
	}
};

export default connectToMongoDB;
