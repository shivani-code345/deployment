// This file contains the sample data for the "Safe Places" feature.
// This upgraded data structure now perfectly matches the new fields in your safehouse.js model.

const sampleSafehouses = [
  {
    name: "Central Police Station (Women's Desk)",
    type: "police",
    address: "123 Police Station Road, Central District, Indore",
    contact: { phone: "100" },
    services: ["Emergency Response", "Women Help Desk", "Crime Reporting"],
    location: {
      type: "Point",
      coordinates: [75.8544, 22.7199] // [longitude, latitude]
    },
    rating: 4.6,
    isOpen24x7: true,
    verified: true
  },
  {
    name: "M.Y. Hospital (One Stop Centre)",
    type: "hospital",
    address: "456 Health Street, Medical District, Indore",
    contact: { phone: "+91-731-2527272" },
    services: ["Emergency Care", "Trauma Unit", "Women's Health"],
    location: {
      type: "Point",
      coordinates: [75.8643, 22.7177] // [longitude, latitude]
    },
    rating: 4.8,
    isOpen24x7: true,
    verified: true
  },
  {
    name: "Aasra Women's Shelter",
    type: "shelter",
    address: "789 Sanctuary Avenue, Safe Zone, Indore",
    contact: { phone: "+91-9876543210" },
    services: ["Temporary Housing", "Counseling", "Legal Aid"],
    location: {
      type: "Point",
      coordinates: [75.8937, 22.7533] // [longitude, latitude]
    },
    rating: 4.9,
    isOpen24x7: true,
    verified: true
  },
  {
    name: "Hope Foundation Safe House",
    type: "safe_house",
    address: "321 Protection Street, Residential Area, Indore",
    contact: { phone: "+91-9123456789" },
    services: ["Safe Accommodation", "Child Care", "Skills Training"],
    location: {
      type: "Point",
      coordinates: [75.8577, 22.7196] // [longitude, latitude]
    },
    rating: 4.7,
    isOpen24x7: false,
    verified: true
  },
  {
    name: "AASHRAY - NGO for Women",
    type: "ngo",
    address: "654 Justice Lane, NGO Quarter, Indore",
    contact: { phone: "+91-982-6022345" },
    services: ["Legal Support", "Advocacy", "Awareness Programs"],
    location: {
      type: "Point",
      coordinates: [75.8823, 22.7203] // [longitude, latitude]
    },
    rating: 4.5,
    isOpen24x7: false,
    verified: true
  }
];

module.exports = sampleSafehouses;