const mongoose = require("mongoose");
const { sampleSafehouses } = require("./data.js");
const Safehouse = require("../models/Safehouse.js");
require('dotenv').config(); 

const MONGO_URL = "mongodb://127.0.0.1:27017/sheShield";

const seedDatabase = async () => {
  try {
    // Clear out any old sample data to prevent duplicates
    await Safehouse.deleteMany({}); 
    console.log("Old safehouse data cleared.");

    // Insert the new sample data
    await Safehouse.insertMany(sampleSafehouses);
    console.log("Sample data was initialized successfully.");
  } catch (error) {
    console.error("Error initializing data:", error);
  }
};

// This part allows the file to be run directly from the command line
const runSeeder = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to DB for seeding.");
    await seedDatabase();
    await mongoose.connection.close();
    console.log("DB connection closed.");
  } catch (err) {
    console.error("DB connection error for seeding:", err);
  }
};

runSeeder();