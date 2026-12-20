const mongoose = require("mongoose");

// ==========================================
// DATABASE CONNECTION CACHE
// ==========================================

let pending = null;

// ==========================================
// CONNECT TO MONGODB
// ==========================================

async function connectDB() {

    // Reuse existing connection

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    // Validate environment variable

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    // Share connection between concurrent requests

    if (!pending) {

        const production =
            process.env.NODE_ENV === "production" ||
            process.env.VERCEL === "1";

        pending = mongoose.connect(
            process.env.MONGO_URI,
            {
                // Connection pooling

                maxPoolSize: 10,
                minPoolSize: 0,

                // Connection timeout

                serverSelectionTimeoutMS: 10000,

                // Manage production indexes separately

                autoIndex: !production,
                autoCreate: !production,
            }
        ).finally(() => {

            // Allow subsequent connection attempts

            pending = null;
        });
    }

    await pending;

    return mongoose.connection;
}

// ==========================================
// EXPORT
// ==========================================

module.exports = connectDB;