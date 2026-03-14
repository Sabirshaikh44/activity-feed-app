const mongoose = require("mongoose");
const activitySeeder = require("../seeders/activitySeeder"); // CommonJS require

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/activityfeed");
        console.log("MongoDB Connected");

        // Run seeder once
        await activitySeeder();
    } catch (error) {
        console.error("MongoDB connection failed", error);
        process.exit(1);
    }
};

module.exports = connectDB;