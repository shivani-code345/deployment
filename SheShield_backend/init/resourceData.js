// This file contains a curated list of trusted resources for the Support Hub.
// The data is based on real organizations in and around Indore, MP.

const resources = [
  // --- Medical Help ---
  {
    name: "M.Y. Hospital (One Stop Crisis Centre)",
    type: "Govt. Hospital",
    category: "Medical Help",
    address: "A.B. Road, Indore, Madhya Pradesh 452001",
    phone: "+91-731-2527272",
    email: "info@myh.gov.in",
    rating: 4.5,
    available24x7: true,
    specialties: ["Emergency Medico-Legal Care", "Trauma Support", "Women's Ward"]
  },
  {
    name: "Choithram Hospital and Research Centre",
    type: "Private Hospital",
    category: "Medical Help",
    address: "Manik Bagh Road, Indore, Madhya Pradesh 452014",
    phone: "+91-731-2362491",
    email: "contact@choithram.org",
    rating: 4.8,
    available24x7: true,
    specialties: ["Gynecology", "Emergency Care", "Psychological First Aid"]
  },
  {
    name: "Apollo Hospitals, Indore",
    type: "Specialized Care",
    category: "Medical Help",
    address: "Sector-D, Scheme No 74C, Vijay Nagar, Indore, Madhya Pradesh 452010",
    phone: "+91-731-2445566",
    email: "indore@apollohospitals.com",
    rating: 4.9,
    available24x7: true,
    specialties: ["Women's Health Unit", "Trauma Care", "24x7 Pharmacy"]
  },

  // --- Legal Aid ---
  {
    name: "District Legal Services Authority (DLSA)",
    type: "Government Legal Aid",
    category: "Legal Aid",
    address: "District Court Campus, Indore, Madhya Pradesh",
    phone: "+91-731-2521100",
    email: "dlsaindore@nic.in",
    rating: 4.9,
    services: ["Free Legal Aid for Women", "Lok Adalat", "Legal Awareness"],
    consultationFee: "Free"
  },
  {
    name: "AASHRAY - The Helping Hand Society",
    type: "NGO Legal Support",
    category: "Legal Aid",
    address: "Sudama Nagar, Indore, Madhya Pradesh",
    phone: "+91-982-6022345",
    email: "aashrayindore@gmail.com",
    rating: 4.7,
    services: ["Domestic Violence Cases", "Counseling", "Documentation Help"],
    consultationFee: "Free"
  },
  {
    name: "Advocate Ritu Sharma & Associates",
    type: "Family & Criminal Lawyer",
    category: "Legal Aid",
    address: "High Court Road, South Tukoganj, Indore, Madhya Pradesh",
    phone: "+91-942-5056789",
    email: "ritu.sharma.adv@gmail.com",
    rating: 4.8,
    services: ["Women's Rights", "Family Law", "Criminal Defense"],
    consultationFee: "₹1000"
  },

  // --- Counseling Services ---
  {
    name: "Dr. Srikanth Reddy's Mind Clinic",
    type: "Clinical Psychologist",
    category: "Counseling",
    address: "AB Road, Near Bombay Hospital, Indore, Madhya Pradesh",
    phone: "+91-777-3017774",
    email: "mindclinic.indore@gmail.com",
    rating: 4.9,
    specialties: ["Trauma Therapy (PTSD)", "Anxiety & Depression", "Women's Mental Health"],
    sessionFee: "₹1200",
    languages: ["English", "Hindi"]
  },
  {
    name: "Umang Psychological Services",
    type: "Counseling Center",
    category: "Counseling",
    address: "Saket Nagar, Indore, Madhya Pradesh",
    phone: "+91-989-3012345",
    email: "umang.counseling@yahoo.com",
    rating: 4.8,
    specialties: ["Individual Counseling", "Group Therapy", "Stress Management"],
    sessionFee: "₹900",
    languages: ["English", "Hindi"]
  },
  {
    name: "Sanjivani Suicide Prevention Helpline",
    type: "24x7 Helpline",
    category: "Counseling",
    address: "Tele-counseling service based in Indore",
    phone: "+91-731-2531111",
    email: "sanjivaniindore@gmail.com",
    rating: 4.7,
    specialties: ["Crisis Intervention", "Confidential Support", "24x7 Availability"],
    sessionFee: "Free",
    languages: ["Hindi", "English"]
  }
];

module.exports = resources;