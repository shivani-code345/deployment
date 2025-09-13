const mongoose = require("mongoose");

const safehouseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    // This defines the type of place (e.g., hospital, police) for filtering
    type: {
        type: String,
        required: true,
        enum: ['police', 'hospital', 'shelter', 'safe_house', 'ngo']
    },
    address: {
        type: String,
        required: true
    },
    contact: {
        phone: {
            type: String,
            required: true
        }
    },
    services: [String],
    // The GeoJSON location object for map queries
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        },
    },
    // Additional fields to match the UI design
    rating: {
        type: Number,
        default: 4.5
    },
    isOpen24x7: {
        type: Boolean,
        default: false
    },
    verified: {
        type: Boolean,
        default: true
    }
});

// This creates a special geospatial index for fast location-based searching
safehouseSchema.index({ location: '2dsphere' });

module.exports = mongoose.model("Safehouse", safehouseSchema);