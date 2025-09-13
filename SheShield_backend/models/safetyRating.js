const mongoose = require("mongoose");

const safetyRatingSchema = new mongoose.Schema({
    // A secure reference to the logged-in user who submitted the rating.
    // This is more secure than storing a username string.
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user', // This must match the name of your User model (e.g., 'user' or 'User')
        required: true
    },
    // The specific location being rated, stored in GeoJSON format for map queries.
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number], // Stored as [longitude, latitude]
            required: true
        }
    },
    // The address or name of the location as typed by the user.
    locationName: {
        type: String,
        required: true
    },
    // The core rating: "safe" or "unsafe".
    rating: {
        type: String,
        required: true,
        enum: ['safe', 'unsafe']
    },
    comment: {
        type: String,
        maxlength: 500 // Limit comment length for security and consistency
    },
    // The category selected by the user in the submission form.
    category: {
        type: String,
        default: 'General'
    },
    // A field to store the helpfulness votes from other users.
    votes: {
        helpful: {
            type: Number,
            default: 0
        },
        notHelpful: {
            type: Number,
            default: 0
        }
    },
    // Automatically records when the rating was submitted.
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// This creates a special geospatial index to make location-based searches very fast.
safetyRatingSchema.index({ location: '2dsphere' });

module.exports = mongoose.model("SafetyRating", safetyRatingSchema);