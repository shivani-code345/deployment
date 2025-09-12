console.log("Starting app.js...");

// --- 1. REQUIRE OUR TOOLS ---
require('dotenv').config();
console.log("Loaded dotenv");
const express = require("express");
console.log("Loaded express");
const mongoose = require("mongoose");
console.log("Loaded mongoose");
const bcrypt = require("bcryptjs");
console.log("Loaded bcryptjs");
const jwt = require("jsonwebtoken");
console.log("Loaded jsonwebtoken");
const axios = require("axios");
console.log("Loaded axios");
const multer = require("multer");
console.log("Loaded multer");
const nodemailer = require("nodemailer");
console.log("Loaded nodemailer");

// Our data "blueprints" (Models)
const User = require("./models/user");
console.log("Loaded User model");
const Safehouse = require("./models/safehouse");
console.log("Loaded Safehouse model");
const Report = require("./models/report");
console.log("Loaded Report model");
const Evidence = require("./models/evidence");
console.log("Loaded Evidence model");

// Our helper modules
const { cloudinary, profileStorage, evidenceStorage } = require("./cloudConfig");
console.log("Loaded Cloudinary config");
const authMiddleware = require("./middleware/authentication");
console.log("Loaded Auth middleware");

// --- 2. SETUP THE APPLICATION ---
console.log("Setting up application...");
const app = express();
const uploadProfilePic = multer({ storage: profileStorage });
const uploadEvidence = multer({ storage: evidenceStorage });
const MONGO_URL = "mongodb://127.0.0.1:27017/;sheShield"
app.use(express.json());

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
console.log("Nodemailer transporter configured.");

// --- 3. CONNECT TO DATABASE ---
async function main() {
  await mongoose.connect(MONGO_URL);
}
console.log("Connecting to database...");
main().then(() => console.log("✅ Connected to Database")).catch(err => console.error("❌ Database Connection Failed:", err));

// --- 4. DEFINE ALL OUR API ROUTES ---
console.log("Defining API routes...");
app.get("/", (req, res) => { res.send("SheShield API is running successfully!"); });

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User with this email already exists." });
    user = new User({ name, email, password });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();
    res.status(201).json({ message: "User registered successfully!" });
  } catch (error) { res.status(500).json({ message: "Server error during registration." }); }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password." });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password." });
    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" }, (err, token) => {
      if (err) throw err;
      res.status(200).json({ message: "Login successful!", token: token });
    });
  } catch (error) { res.status(500).json({ message: "Server error during login." }); }
});

app.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.status(200).json(user);
  } catch (error) { res.status(500).json({ message: "Server error fetching profile." }); }
});

app.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { name, phoneNumber, address } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { name, phoneNumber, address }, { new: true }).select("-password");
    res.status(200).json({ message: "Profile updated successfully!", user });
  } catch (error) { res.status(500).json({ message: "Server error updating profile." }); }
});

app.post("/profile/picture", authMiddleware, uploadProfilePic.single('profilePicture'), async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.user.id, { profilePicture: req.file.path }, { new: true }).select("-password");
        res.status(200).json({ message: "Profile picture uploaded successfully!", user });
    } catch (error) { res.status(500).json({ message: "Server error uploading picture." }); }
});

app.post("/profile/contacts", authMiddleware, async (req, res) => {
    try {
        const { name, phone, email } = req.body;
        const user = await User.findById(req.user.id);
        user.trustedContacts.push({ name, phone, email });
        await user.save();
        const updatedUser = await User.findById(req.user.id).select("-password");
        res.status(200).json({ message: "Trusted contact added successfully!", user: updatedUser });
    } catch (error) { res.status(500).json({ message: "Server error adding contact." }); }
});

app.delete("/profile/contacts/:contactId", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const contactId = req.params.contactId.replace(/['"]+/g, '');
        user.trustedContacts.pull({ _id: contactId });
        await user.save();
        const updatedUser = await User.findById(req.user.id).select("-password");
        res.status(200).json({ message: "Trusted contact removed successfully!", user: updatedUser });
    } catch (error) { res.status(500).json({ message: "Server error removing contact." }); }
});

app.get("/evidence", authMiddleware, async (req, res) => {
    try {
        const evidenceList = await Evidence.find({ owner: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(evidenceList);
    } catch (error) { res.status(500).json({ message: "Server error fetching evidence." }); }
});

app.post("/evidence", authMiddleware, uploadEvidence.single('evidenceFile'), async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!req.file) return res.status(400).json({ message: "An evidence file is required." });
        if (!title) return res.status(400).json({ message: "A title is required for the evidence." });
        const newEvidence = new Evidence({ owner: req.user.id, title, description, fileUrl: req.file.path, cloudinaryPublicId: req.file.filename, fileType: req.file.mimetype.split('/')[0] });
        await newEvidence.save();
        res.status(201).json({ message: "Evidence securely uploaded.", evidence: newEvidence });
    } catch (error) { res.status(500).json({ message: "Server error uploading evidence." }); }
});

app.delete("/evidence/:evidenceId", authMiddleware, async (req, res) => {
    try {
        const evidence = await Evidence.findById(req.params.evidenceId);
        if (!evidence || evidence.owner.toString() !== req.user.id) return res.status(401).json({ message: "User not authorized or evidence not found." });
        await cloudinary.uploader.destroy(evidence.cloudinaryPublicId);
        await Evidence.findByIdAndDelete(req.params.evidenceId);
        res.status(200).json({ message: "Evidence deleted successfully." });
    } catch (error) { res.status(500).json({ message: "Server error deleting evidence." }); }
});

app.get("/safehouses", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (lat && lon) {
      const safehouses = await Safehouse.find({ location: { $near: { $geometry: { type: "Point", coordinates: [parseFloat(lon), parseFloat(lat)] }, $maxDistance: 50000, }, }, });
      return res.status(200).json(safehouses);
    }
    const allSafehouses = await Safehouse.find();
    res.status(200).json(allSafehouses);
  } catch (error) { res.status(500).json({ message: "Server error fetching safehouses." }); }
});

app.post("/safehouses", authMiddleware, async (req, res) => {
  try {
    const { name, address, contact, services } = req.body;
    const GEOCODING_API_KEY = process.env.GEOCODING_API_KEY;
    if (!GEOCODING_API_KEY) return res.status(500).json({ message: "Server is missing a Geocoding API key."});
    const geocodingUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GEOCODING_API_KEY}`;
    const response = await axios.get(geocodingUrl);
    if (!response.data || !response.data.results[0]) return res.status(400).json({ message: "Could not find coordinates for that address." });
    const { lat, lng } = response.data.results[0].geometry.location;
    const location = { type: "Point", coordinates: [lng, lat] };
    const newSafehouse = new Safehouse({ name, address, contact, services, location });
    await newSafehouse.save();
    res.status(201).json({ message: "Safehouse created successfully!", safehouse: newSafehouse });
  } catch (error) { res.status(500).json({ message: "Error creating safehouse." }); }
});

app.post("/reports", async (req, res) => {
  try {
    const { incidentType, description, location, date } = req.body;
    const newReport = new Report({ incidentType, description, location, date });
    await newReport.save();
    res.status(201).json({ message: "Report submitted anonymously. Thank you." });
  } catch (error) { res.status(500).json({ message: "Server error during report submission." }); }
});

app.post("/sos", authMiddleware, async (req, res) => {
    try {
        const { lat, lon } = req.body;
        const user = await User.findById(req.user.id);
        const contactsToAlert = user.trustedContacts.filter(contact => contact.email);
        if (contactsToAlert.length === 0) return res.status(400).json({ message: "No trusted contacts with email addresses found." });
        const locationLink = `http://maps.google.com?q=${lat},${lon}`;
        const subject = `SOS ALERT from ${user.name}!`;
        const messageBody = `<h1>Emergency SOS!</h1><p>From <strong>${user.name}</strong>.</p><p>Location: <a href="${locationLink}">${locationLink}</a></p><p>Please contact them immediately.</p>`;
        for (const contact of contactsToAlert) {
            await transporter.sendMail({ from: `"SheShield Alert" <${process.env.EMAIL_USER}>`, to: contact.email, subject: subject, html: messageBody });
        }
        res.status(200).json({ message: "SOS email alerts sent successfully." });
    } catch (error) { res.status(500).json({ message: "Server error sending SOS alerts." }); }
});

console.log("Defining global error handler...");
app.use((err, req, res, next) => {
    console.error("--- UNHANDLED ERROR ---", err);
    res.status(500).send('Something broke on the server!');
});

// --- 5. START THE SERVER ---
const PORT = process.env.PORT || 8080;
console.log("Starting server...");
app.listen(PORT, '0.0.0.0', () => { console.log(`✅ Server is live and listening on port ${PORT}`); });
console.log("Server start command issued.");

