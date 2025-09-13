const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String },
    category: {
        type: String,
        required: true,
        enum: ['Medical Help', 'Legal Aid', 'Counseling']
    },
    address: { type: String },
    phone: { type: String },
    email: { type: String },
    specialties: [String],
    services: [String],
    rating: { type: Number },
    available24x7: { type: Boolean, default: false },
    consultationFee: { type: String },
    sessionFee: { type: String },
    languages: [String]
});

module.exports = mongoose.model("Resource", resourceSchema);