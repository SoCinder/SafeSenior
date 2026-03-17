const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        // Use the .env variable OR use the local database URL if the variable is missing
        const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/team2_project";

        const conn = await mongoose.connect(mongoUri);

        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;