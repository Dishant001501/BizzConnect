const mongoose = require("mongoose");

// ==========================================
// DATABASE CONNECTION CACHE
// ==========================================

let connectionPromise = null;

// ==========================================
// CONNECT TO MONGODB
// ==========================================

const connectDB = async () => {
  // Reuse an existing database connection
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // Validate environment variable
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured");
  }

  // Create a connection only when required
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(
      process.env.MONGO_URI,
      {
        maxPoolSize: 10,
        minPoolSize: 0,
        serverSelectionTimeoutMS: 10000,

        // Production indexes are managed separately
        autoIndex: process.env.NODE_ENV !== "production",
        autoCreate: process.env.NODE_ENV !== "production",
      }
    );
  }

  try {
    await connectionPromise;

    console.log("MongoDB Connected Successfully!");

    return mongoose.connection;

  } catch (error) {
    console.error(
      "MongoDB Connection Failed:",
      error.name
    );

    throw error;

  } finally {
    connectionPromise = null;
  }
};

module.exports = connectDB;