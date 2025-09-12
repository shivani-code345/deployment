const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reportSchema = new Schema({
  incidentType: {
    type: String,
    required: true,
    trim: true, // Removes any extra whitespace
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Report = mongoose.model("Report", reportSchema);
module.exports = Report;