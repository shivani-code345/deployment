// --- 1. REQUIRE OUR TOOLS ---
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// --- 2. CONFIGURE CLOUDINARY ---
// This logs in to your main Cloudinary account.
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

// --- 3. CONFIGURE STORAGE FOR PROFILE PICTURES ---
// This configuration is ONLY for profile pictures.
const profileStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'SheShield_Profile_Pictures',
        // --- THIS IS THE UPDATED, MORE FLEXIBLE LIST ---
        allowedFormats: ['jpeg', 'png', 'jpg', 'gif', 'webp']
    },
});

// --- 4. CONFIGURE STORAGE FOR EVIDENCE FILES ---
const evidenceStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'SheShield_Evidence',
        resource_type: "auto", 
        allowedFormats: ['jpeg', 'png', 'jpg', 'mp3', 'wav', 'mp4', 'mov', 'gif', 'webp']
    },
});

// --- 5. EXPORT EVERYTHING ---
module.exports = {
    cloudinary,
    profileStorage,
    evidenceStorage
};
