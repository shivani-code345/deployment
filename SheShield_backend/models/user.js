const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const trustedContactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: { 
        type: String
    }
});

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    default: "", 
  },
  address: {
    type: String,
    default: "",
  },
  profilePicture: {
    type: String, 
    default: "",
  },
  trustedContacts: [trustedContactSchema],
  date: {
    type: Date,
    default: Date.now,
  },
});

const User = mongoose.model("User", userSchema);
module.exports = User;