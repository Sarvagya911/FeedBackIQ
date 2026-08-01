const mongoose = require("mongoose");

// This function runs once when the server starts.
// It connects our Node app to the MongoDB database using the
// connection string stored in .env (MONGO_URI).
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1); // stop the server if the DB can't connect
  }
};

module.exports = connectDB;
