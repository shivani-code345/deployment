const mongoose = require("mongoose");

const evidenceSchema = new mongoose.Schema({
    // This is the most important field. It links the evidence to a specific user.
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Creates a reference to the User model
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    // This will be the secure URL of the file stored on Cloudinary
    fileUrl: {
        type: String,
        required: true
    },
    // The public_id is needed if we ever want to delete the file from Cloudinary
    cloudinaryPublicId: {
        type: String,
        required: true
    },
    // We'll store the file type (e.g., 'image', 'audio', 'video')
    fileType: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Evidence", evidenceSchema);
