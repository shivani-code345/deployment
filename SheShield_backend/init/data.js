const sampleSafehouses = [
  {
    name: "Blijf Groep - Oranje Huis Amsterdam",
    address: "Eerste Helmersstraat 104, 1054 EG Amsterdam, Netherlands",
    location: {
      type: "Point",
      coordinates: [4.8722, 52.3600],
    },
    contact: "+31 88 234 2450",
    services: ["Shelter", "Counselling", "Legal Aid", "Emergency Housing"],
  },
  {
    name: "Moviera - Vrouwenopvang Utrecht",
    address: "Arthur van Schendelstraat 600, 3511 MJ Utrecht, Netherlands",
    location: {
      type: "Point",
      coordinates: [5.1200, 52.0850],
    },
    contact: "+31 30 276 7474",
    services: ["Shelter", "Psychological Support", "Rehabilitation"],
  },
  {
    name: "Arosa Vrouwenopvang Rotterdam",
    address: "Mathenesserlaan 251, 3021 HD Rotterdam, Netherlands",
    location: {
      type: "Point",
      coordinates: [4.4567, 51.9125],
    },
    contact: "+31 10 820 0840",
    services: ["Shelter", "Legal Aid", "Counselling"],
  },
];

// We export the data so it can be imported and used by our initialization script
module.exports = { sampleSafehouses };