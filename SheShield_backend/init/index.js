const mongoose = require("mongoose");

// --- 1. Import all the necessary models and data files ---
// Make sure the model paths and filenames match your project exactly.
const Safehouse = require("../models/safehouse");
const Resource = require("../models/resource");

const sampleSafehouses = require("./data.js");
const sampleResources = require("./resourceData.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/sheShield";

// --- 2. Database Connection Function ---
async function main() {
    await mongoose.connect(MONGO_URL);
}

// --- 3. The Main Seeding Function ---
// This function will delete old data and insert the new sample data.
const seedDatabase = async () => {
    // Seed Safehouses
    await Safehouse.deleteMany({});
    await Safehouse.insertMany(sampleSafehouses);
    console.log("✅ Safehouse data has been initialized!");

    // Seed Support Hub Resources
    await Resource.deleteMany({});
    await Resource.insertMany(sampleResources);
    console.log("✅ Support Hub Resource data has been initialized!");
};

// --- 4. Main Execution Block ---
// This runs the seeder and handles closing the connection.
const runSeeder = async () => {
    try {
        await main();
        console.log("Connected to DB for seeding.");
        await seedDatabase();
    } catch (err) {
        console.error("Seeder script failed:", err);
    } finally {
        // This ensures the connection is closed, whether it succeeds or fails.
        await mongoose.connection.close();
        console.log("DB connection closed.");
    }
};

// --- 5. Run the script ---
runSeeder();