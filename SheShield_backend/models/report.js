const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
    // --- From Step 1: Incident Details ---
    incidentType: {
        type: String,
        required: true,
    },
    dateOfIncident: {
        type: Date,
        required: true,
    },
    timeOfIncident: {
        type: String, 
    },
    location: {
        type: String,
        required: true
    },
    locationDetails: {
        type: String,
    },

    // --- From Step 2: Description ---
    incidentDescription: {
        type: String,
        required: true,
    },
    perpetratorInfo: {
        type: String,
    },
    witnessInfo: {
        type: String,
    },

    // --- From Step 3: Additional Information ---
    injuriesOrDamage: {
        type: String,
    },
    reportedBefore: {
        type: String, 
    },
    previousReportDetails: { 
        type: String,
    },

    // --- From Step 4: Evidence & Support ---
    hasEvidence: {
        type: Boolean,
        default: false,
    },
    supportServicesNeeded: [String], // An array of strings like ["Medical Care", "Legal Assistance"]

    // --- From Step 5: Review & Submit ---
    contactPreference: {
        type: String,
        enum: ['none', 'email', 'platform'], 
        default: 'none'
    },
    additionalComments: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Report", reportSchema);