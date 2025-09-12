const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const safehouseSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  // Using the GeoJSON Point format for location data
  // This is a special object format that MongoDB understands for mapping
  location: {
    type: {
      type: String,
      enum: ['Point'], // 'location.type' must always be 'Point'
      required: true,
    },
    coordinates: {
      type: [Number], // Stored in the format [longitude, latitude]
      required: true,
    },
  },
  contact: {
    type: String,
    required: true,
  },
  services: {
    type: [String], // An array of strings, e.g., ["Shelter", "Counselling"]
    default: [],
  },
});

// This is a crucial step for performance.
// It creates a special geospatial index that makes searching for nearby
// locations extremely fast and efficient.
safehouseSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Safehouse", safehouseSchema);