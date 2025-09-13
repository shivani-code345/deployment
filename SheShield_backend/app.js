require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const multer = require("multer");
const nodemailer = require("nodemailer");
const cors = require("cors");
const app = express();


const User = require("./models/user");
const Safehouse = require("./models/safehouse");
const Report = require("./models/report");
const Evidence = require("./models/evidence");
const Resource = require("./models/resource");

// Our helper modules
const { cloudinary, profileStorage, evidenceStorage } = require("./cloudConfig");
const authMiddleware = require("./middleware/authentication");
// const seedDatabase = require("./init/index.js");

// --- 2. SETUP THE APPLICATION ---

const uploadProfilePic = multer({ storage: profileStorage });
const uploadEvidence = multer({ storage: evidenceStorage });
const MONGO_URL = "mongodb://127.0.0.1:27017/sheShield";
app.use(express.json());
app.use(cors());

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// --- 3. CONNECT TO DATABASE ---
main() 
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

// --- 4. DEFINE ALL OUR API ROUTES ---
app.get("/", (req, res) => {
  res.send("SheShield API is running successfully!");
});

// == USER AUTHENTICATION ROUTES ==
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User with this email already exists." });
    }
    user = new User({ name, email, password });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();
    res.status(201).json({ message: "User registered successfully!" });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: "Server error during registration." });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password." });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }
    const payload = { user: { id: user.id } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" }, (err, token) => {
      if (err) throw err;
      res.status(200).json({ message: "Login successful!", token: token });
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ message: "Server error during login." });
  }
});

// == USER PROFILE ROUTES (PROTECTED) ==
app.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    res.status(500).json({ message: "Server error fetching profile." });
  }
});

app.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { name, phoneNumber, address } = req.body;
    const updatedData = { name, phoneNumber, address };
    const user = await User.findByIdAndUpdate(req.user.id, { $set: updatedData }, { new: true }).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.status(200).json({ message: "Profile updated successfully!", user });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    res.status(500).json({ message: "Server error updating profile." });
  }
});

// Change user password (Protected Route)
app.put("/profile/password", authMiddleware, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: "Both old and new passwords are required." });
        }
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        // 3. Compare the provided oldPassword with the one in the database
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect old password." });
        }
        // 4. Hash the new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        await user.save();
        res.status(200).json({ message: "Password updated successfully." });
    } catch (error) {
        console.error("PASSWORD UPDATE ERROR:", error);
        res.status(500).json({ message: "Server error updating password." });
    }
});

app.post("/profile/picture", authMiddleware, uploadProfilePic.single('profilePicture'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded." });
        }
        const user = await User.findByIdAndUpdate(req.user.id, { profilePicture: req.file.path }, { new: true }).select("-password");
        res.status(200).json({ message: "Profile picture uploaded successfully!", user });
    } catch (error) {
        console.error("PROFILE PICTURE UPLOAD ERROR:", error);
        res.status(500).json({ message: "Server error uploading picture." });
    }
});

// == TRUSTED CONTACTS ROUTES (PROTECTED) ==
app.post("/profile/contacts", authMiddleware, async (req, res) => {
    try {
        const { name, phone, email } = req.body;
        if (!name || !phone) {
            return res.status(400).json({ message: "Name and phone are required." });
        }
        const user = await User.findById(req.user.id);
        user.trustedContacts.push({ name, phone, email });
        await user.save();
        const updatedUser = await User.findById(req.user.id).select("-password");
        res.status(200).json({ message: "Trusted contact added successfully!", user: updatedUser });
    } catch (error) {
        console.error("ADD CONTACT ERROR:", error);
        res.status(500).json({ message: "Server error adding contact." });
    }
});

app.delete("/profile/contacts/:contactId", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const contactId = req.params.contactId.replace(/['"]+/g, '');
        
        user.trustedContacts.pull({ _id: contactId });
        await user.save();
        
        const updatedUser = await User.findById(req.user.id).select("-password");
        res.status(200).json({ message: "Trusted contact removed successfully!", user: updatedUser });
    } catch (error) { 
        console.error("DELETE CONTACT ERROR:", error); 
        res.status(500).json({ message: "Server error removing contact." }); 
    }
});

// == EVIDENCE LOCKER ROUTES (PROTECTED) ---
app.get("/evidence", authMiddleware, async (req, res) => {
    try {
        const evidenceList = await Evidence.find({ owner: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(evidenceList);
    } catch (error) {
        console.error("GET EVIDENCE ERROR:", error);
        res.status(500).json({ message: "Server error fetching evidence." });
    }
});

app.post("/evidence", authMiddleware, uploadEvidence.single('evidenceFile'), async (req, res) => {
    try {
        const { title, description } = req.body;
        if (!req.file) {
            return res.status(400).json({ message: "An evidence file is required." });
        }
        const newEvidence = new Evidence({
            owner: req.user.id,
            title,
            description,
            fileUrl: req.file.path,
            cloudinaryPublicId: req.file.filename,
            fileType: req.file.mimetype.split('/')[0]
        });
        await newEvidence.save();
        res.status(201).json({ message: "Evidence securely uploaded.", evidence: newEvidence });
    } catch (error) {
        console.error("EVIDENCE UPLOAD ERROR:", error);
        res.status(500).json({ message: "Server error uploading evidence." });
    }
});

app.delete("/evidence/:evidenceId", authMiddleware, async (req, res) => {
    try {
        const evidence = await Evidence.findById(req.params.evidenceId);
        if (evidence.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: "User not authorized." });
        }
        await cloudinary.uploader.destroy(evidence.cloudinaryPublicId);
        await Evidence.findByIdAndDelete(req.params.evidenceId);
        res.status(200).json({ message: "Evidence deleted successfully." });
    } catch (error) {
        console.error("DELETE EVIDENCE ERROR:", error);
        res.status(500).json({ message: "Server error deleting evidence." });
    }
});

// == SAFEHOUSE FINDER & OTHER PUBLIC ROUTES ==
app.get("/safehouses", async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (lat && lon) {
      const safehouses = await Safehouse.find({
        location: {
          $near: {
            $geometry: { type: "Point", coordinates: [parseFloat(lon), parseFloat(lat)] },
            $maxDistance: 50000,
          },
        },
      });
      return res.status(200).json(safehouses);
    }
    const allSafehouses = await Safehouse.find();
    res.status(200).json(allSafehouses);
  } catch (error) {
    console.error("GET SAFEHOUSE ERROR:", error);
    res.status(500).json({ message: "Server error fetching safehouses." });
  }
});

// This is the correct route that uses axios
app.post("/safehouses", authMiddleware, async (req, res) => {
  try {
    const { name, address, contact, services } = req.body;
    const GEOCODING_API_KEY = process.env.GEOCODING_API_KEY;
    if (!GEOCODING_API_KEY) {
        return res.status(500).json({ message: "Server is missing a Geocoding API key."});
    }
    const geocodingUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GEOCODING_API_KEY}`;
    
    // --- AXIOS IS USED RIGHT HERE ---
    const response = await axios.get(geocodingUrl);
    
    if (!response.data || !response.data.results[0]) {
      return res.status(400).json({ message: "Could not find coordinates for that address." });
    }

    const { lat, lng } = response.data.results[0].geometry.location;
    const location = { type: "Point", coordinates: [lng, lat] };

    const newSafehouse = new Safehouse({ name, address, contact, services, location });
    await newSafehouse.save();
    res.status(201).json({ message: "Safehouse created successfully!", safehouse: newSafehouse });
  } catch (error) {
    console.error("CREATE SAFEHOUSE ERROR:", error);
    res.status(500).json({ message: "Error creating safehouse." });
  }
});

app.post("/reports", async (req, res) => {
  try {
    const { incidentType, description, location, date } = req.body;
    const newReport = new Report({ incidentType, description, location, date });
    await newReport.save();
    res.status(201).json({ message: "Report submitted anonymously. Thank you." });
  } catch (error) {
    console.error("ANONYMOUS REPORT ERROR:", error);
    res.status(500).json({ message: "Server error during report submission." });
  }
});

// ... (all previous code is the same until the /reports route)

// == CHATBOT ROUTE (MOCK AI) ==
app.post("/chatbot", authMiddleware, async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ message: "A message is required." });
        }

        let botResponse = "I'm here to help. How are you feeling right now? You can ask me about safety tips, legal rights, or finding support.";

        // Simple keyword-based logic for the hackathon demo
        const lowerCaseMessage = message.toLowerCase();
        if (lowerCaseMessage.includes("help") || lowerCaseMessage.includes("scared")) {
            botResponse = "I understand you're feeling scared. Please know you're not alone. The first priority is your safety. Are you in a safe place right now?";
        } else if (lowerCaseMessage.includes("report") || lowerCaseMessage.includes("police")) {
            botResponse = "If you're considering reporting an incident, I can guide you. You can use our Anonymous Reporting feature, or I can help you find the nearest police station with a women's help desk in the Safe Places section.";
        } else if (lowerCaseMessage.includes("legal") || lowerCaseMessage.includes("rights")) {
            botResponse = "Understanding your legal rights is a powerful step. The Support Hub has a list of free legal aid services that specialize in women's rights. They can provide expert advice.";
        } else if (lowerCaseMessage.includes("counseling") || lowerCaseMessage.includes("talk")) {
            botResponse = "It's brave to seek support. The Counseling section in the Support Hub lists verified therapists and support groups who can help you process what you're going through.";
        }

        res.status(200).json({ response: botResponse });

    } catch (error) {
        console.error("CHATBOT ERROR:", error);
        res.status(500).json({ message: "Server error in SheBot." });
    }
});

app.get("/safety-ratings", async (req, res) => {
    try {
        // Find all ratings and use .populate() to include the name of the user who submitted it.
        // We select only the 'name' to avoid sending the user's private info like email.
        const ratings = await SafetyRating.find({}).populate('user', 'name'); 
        res.status(200).json(ratings);
    } catch (error) {
        console.error("GET RATINGS ERROR:", error);
        res.status(500).json({ message: "Server error fetching safety ratings." });
    }
});

app.post("/safety-ratings", authMiddleware, async (req, res) => {
    try {
        const { locationName, rating, comment, coordinates } = req.body;

        // Backend validation to ensure the most important data is present.
        if (!locationName || !rating || !coordinates || !coordinates.lat || !coordinates.lng) {
            return res.status(400).json({ message: "Location name, rating, and coordinates are required." });
        }

        const newRating = new SafetyRating({
            user: req.user.id, // The user ID comes from the authMiddleware token
            locationName,
            rating,
            comment,
            location: {
                type: "Point",
                // Storing coordinates in [longitude, latitude] format as required by GeoJSON
                coordinates: [coordinates.lng, coordinates.lat] 
            }
        });

        await newRating.save();
        res.status(201).json({ message: "Safety rating submitted successfully!", rating: newRating });

    } catch (error) {
        console.error("SUBMIT RATING ERROR:", error);
        res.status(500).json({ message: "Server error submitting safety rating." });
    }
});



app.post("/sos", authMiddleware, async (req, res) => {
    try {
        const { lat, lon } = req.body;
        if (!lat || !lon) {
            return res.status(400).json({ message: "Location coordinates are required." });
        }
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        const contactsToAlert = user.trustedContacts.filter(contact => contact.email);
        if (contactsToAlert.length === 0) {
            return res.status(400).json({ message: "No trusted contacts with email addresses found." });
        }
        const locationLink = `http://maps.google.com?q=${lat},${lon}`;
        const subject = `SOS ALERT from ${user.name}!`;
        const messageBody = `<h1>Emergency SOS!</h1><p>From <strong>${user.name}</strong>.</p><p>Location:</p><p><a href="${locationLink}">${locationLink}</a></p><p>Please contact them immediately.</p>`;
        for (const contact of contactsToAlert) {
            await transporter.sendMail({
                from: `"SheShield Alert" <${process.env.EMAIL_USER}>`, to: contact.email, subject: subject, html: messageBody
            });
        }
        res.status(200).json({ message: "SOS email alerts sent successfully." });
    } catch (error) {
        console.error("SOS ERROR:", error);
        res.status(500).json({ message: "Server error sending SOS alerts." });
    }
});

app.get("/resources", async (req, res) => {
    try {
        const allResources = await Resource.find({});
        res.status(200).json(allResources);
    } catch (error) {
      console.error("GET RESOURCES ERROR:", error);
        res.status(500).json({ message: "Server error fetching resources." });
    }
});

// --- 5. GLOBAL ERROR HANDLER ---
// This "safety net" middleware will catch any unhandled errors from any route
app.use((err, req, res, next) => {
    console.error("--- UNHANDLED ERROR ---");
    console.error(err.stack); // This prints the detailed error
    res.status(500).send('Something broke on the server!');
});

app.listen(8080, '0.0.0.0', () => {
  console.log("Server is live and listening on port 8080");
});

