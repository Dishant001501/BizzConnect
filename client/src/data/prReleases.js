export const pageContent = {
  eyebrow: "BHARAT STARTUP / PRESS & MEDIA",
  title: ["THE STORIES", "BEHIND", "INDIA'S NEXT", "BIG IDEAS"],
  description:
    "Discover the announcements, milestones and ideas shaping India's next generation of startups.",
  introHighlights: ["INNOVATION", "AMBITION", "IMPACT"],

  latestEyebrow: "THE NEWSROOM",
  latestTitle: "Latest on the wire",
  latestBadge: "UPDATES",
  latestFooter: "THE LATEST STARTUP UPDATES",

  dividerLeft: "THE STARTUP PRESS",
  dividerRight: "INDEPENDENT IDEAS. BIGGER IMPACT.",

  releasesEyebrow: "DISCOVER WHAT'S NEW",
  releasesTitle: "The PR",
  releasesHighlight: "Collection.",
  releasesDescription:
    "Stories, announcements and milestones from India's startup ecosystem.",
  searchPlaceholder: "Search startups, stories or categories...",

  submitEyebrow: "HAVE SOMETHING WORTH SHARING?",
  submitTitle: "YOUR STORY",
  submitHighlight: "DESERVES THE SPOTLIGHT.",
  submitButton: "SUBMIT YOUR STORY",

  bottomLeft: "BHARAT STARTUP — PR HUB",
  bottomRight: "GIVING INNOVATION A VOICE."
};

export const categories = [
  "All",
  "AI & Robotics",
  "AI & SaaS",
  "Fintech",
  "CleanTech",
  "HealthTech",
  "Agriculture",
  "Logistics"
];

export const latestUpdates = [
  {
    id: 1,
    company: "Nexar Robotics",
    category: "AI & Robotics",
    title: "Introducing intelligent automation for modern industries.",
    date: "2026-12-01"
  },
  {
    id: 2,
    company: "Finova",
    category: "Fintech",
    title: "A major milestone in the fintech ecosystem.",
    date: "2026-11-28"
  },
  {
    id: 3,
    company: "GreenGrid",
    category: "CleanTech",
    title: "Expanding sustainable energy solutions.",
    date: "2026-11-25"
  },
  {
    id: 4,
    company: "MediCore",
    category: "HealthTech",
    title: "A new initiative in digital healthcare.",
    date: "2026-11-22"
  }
];

/* =========================================
   SAMPLE IMAGES
   Used by the sample releases 13-40 below.
   Replace them with each startup's own image.
========================================= */

const sampleImages = {
  robotics:
    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200",
  saas: [
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200"
  ],
  fintech: [
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200",
    "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200"
  ],
  cleanTech: [
    "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200",
    "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200"
  ],
  health:
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200",
  agriculture: [
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200",
    "https://images.unsplash.com/photo-1499529112087-3cb3b73cec95?w=1200"
  ],
  logistics:
    "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200"
};

/* =========================================
   STARTUP PRESS RELEASES
   Add new startup objects at the end of this array.
   The page shows 20 releases per page and builds the
   card layout and pagination automatically.

   Required: id (unique), company, category, location,
             date (YYYY-MM-DD), title, description, image
   Optional: readTime (e.g. "5 min read")
========================================= */

export const prReleases = [
  {
    id: 1,
    company: "Nexar Robotics",
    category: "AI & Robotics",
    location: "Pune, India",
    date: "2026-12-01",
    readTime: "5 min read",
    title: "Building the next generation of intelligent automation.",
    description:
      "Nexar Robotics introduces a new approach to intelligent automation for modern industries.",
    image:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200",
    featured: true
  },
  {
    id: 2,
    company: "Finova",
    category: "Fintech",
    location: "Mumbai, India",
    date: "2026-11-28",
    readTime: "4 min read",
    title: "Making financial access simpler for growing businesses.",
    description:
      "Finova is developing accessible financial technology for businesses and their customers.",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200"
  },
  {
    id: 3,
    company: "GreenGrid",
    category: "CleanTech",
    location: "Bengaluru, India",
    date: "2026-11-25",
    readTime: "6 min read",
    title: "A cleaner future powered by smarter energy.",
    description:
      "GreenGrid is expanding its sustainable energy technology network.",
    image:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200"
  },
  {
    id: 4,
    company: "MediCore",
    category: "HealthTech",
    location: "Hyderabad, India",
    date: "2026-11-22",
    readTime: "5 min read",
    title: "Making healthcare technology more accessible.",
    description:
      "MediCore introduces a new digital healthcare initiative.",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200"
  },
  {
    id: 5,
    company: "CloudNest",
    category: "AI & SaaS",
    location: "Delhi, India",
    date: "2026-11-19",
    readTime: "6 min read",
    title: "A new chapter in intelligent cloud solutions.",
    description:
      "CloudNest announces its latest technology platform for modern businesses.",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200"
  },
  {
    id: 6,
    company: "AgroNext",
    category: "Agriculture",
    location: "Ahmedabad, India",
    date: "2026-11-16",
    readTime: "7 min read",
    title: "Empowering India's agricultural ecosystem.",
    description:
      "AgroNext brings smarter technology tools to the agricultural community.",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200"
  },
  {
    id: 7,
    company: "ElectraVolt",
    category: "CleanTech",
    location: "Chennai, India",
    date: "2026-11-12",
    readTime: "10 min read",
    title: "Driving the next chapter of electric mobility.",
    description:
      "ElectraVolt shares its latest developments in battery technology.",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200"
  },
  {
    id: 8,
    company: "Tarang",
    category: "Fintech",
    location: "Bengaluru, India",
    date: "2026-11-08",
    readTime: "6 min read",
    title: "Creating better financial experiences for everyone.",
    description:
      "Tarang is developing digital financial experiences for everyday users.",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200"
  },
  {
    id: 9,
    company: "Sheetal Cold Chain",
    category: "Logistics",
    location: "Ahmedabad, India",
    date: "2026-11-04",
    readTime: "8 min read",
    title: "Transforming how businesses move temperature-sensitive goods.",
    description:
      "Sheetal Cold Chain is expanding smart logistics solutions across new markets.",
    image:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200"
  },
  {
    id: 10,
    company: "KisanDoot",
    category: "Agriculture",
    location: "Nashik, India",
    date: "2026-10-30",
    readTime: "7 min read",
    title: "Bringing intelligent tools closer to farmers.",
    description:
      "KisanDoot is developing technology-led solutions for the agricultural community.",
    image:
      "https://images.unsplash.com/photo-1499529112087-3cb3b73cec95?w=1200"
  },
  {
    id: 11,
    company: "PixelForge",
    category: "AI & SaaS",
    location: "Pune, India",
    date: "2026-10-26",
    readTime: "5 min read",
    title: "Reimagining creative workflows with artificial intelligence.",
    description:
      "PixelForge is building creative technology tools powered by artificial intelligence.",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200"
  },
  {
    id: 12,
    company: "UrbanLeaf",
    category: "CleanTech",
    location: "Jaipur, India",
    date: "2026-10-21",
    readTime: "4 min read",
    title: "Building greener spaces for tomorrow's cities.",
    description:
      "UrbanLeaf is working on sustainability projects for urban communities.",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200"
  },

  /* ---------- Sample releases 13-40 (replace with real ones) ---------- */

  {
    id: 13,
    company: "Vistara Drones",
    category: "AI & Robotics",
    location: "Bengaluru, India",
    date: "2026-10-18",
    readTime: "5 min read",
    title: "Smarter drones for safer inspections.",
    description:
      "Vistara Drones introduces autonomous inspection tools for industrial teams.",
    image: sampleImages.robotics
  },
  {
    id: 14,
    company: "Paysetu",
    category: "Fintech",
    location: "Mumbai, India",
    date: "2026-10-15",
    readTime: "4 min read",
    title: "Simplifying digital payments for small merchants.",
    description:
      "Paysetu is building easy payment tools for neighbourhood businesses.",
    image: sampleImages.fintech[0]
  },
  {
    id: 15,
    company: "SolarNest",
    category: "CleanTech",
    location: "Jaipur, India",
    date: "2026-10-12",
    readTime: "6 min read",
    title: "Bringing affordable solar power to more homes.",
    description:
      "SolarNest shares its plan to make rooftop solar easier to adopt.",
    image: sampleImages.cleanTech[0]
  },
  {
    id: 16,
    company: "CureLoop",
    category: "HealthTech",
    location: "Chennai, India",
    date: "2026-10-09",
    readTime: "5 min read",
    title: "Connecting patients and clinics through one platform.",
    description:
      "CureLoop launches a simple way to manage appointments and follow-ups.",
    image: sampleImages.health
  },
  {
    id: 17,
    company: "DataKriya",
    category: "AI & SaaS",
    location: "Hyderabad, India",
    date: "2026-10-06",
    readTime: "6 min read",
    title: "Turning business data into clear decisions.",
    description:
      "DataKriya introduces an analytics workspace built for growing teams.",
    image: sampleImages.saas[0]
  },
  {
    id: 18,
    company: "KhetiAI",
    category: "Agriculture",
    location: "Indore, India",
    date: "2026-10-03",
    readTime: "7 min read",
    title: "Helping farmers plan every season with confidence.",
    description:
      "KhetiAI is developing planning tools for modern farming communities.",
    image: sampleImages.agriculture[0]
  },
  {
    id: 19,
    company: "RouteMitra",
    category: "Logistics",
    location: "Delhi, India",
    date: "2026-09-30",
    readTime: "5 min read",
    title: "Smarter routes for faster deliveries.",
    description:
      "RouteMitra announces route planning tools for growing delivery fleets.",
    image: sampleImages.logistics
  },
  {
    id: 20,
    company: "RoboKarigar",
    category: "AI & Robotics",
    location: "Pune, India",
    date: "2026-09-27",
    readTime: "6 min read",
    title: "Robots that work alongside people on the factory floor.",
    description:
      "RoboKarigar shares its approach to collaborative robotics for small factories.",
    image: sampleImages.robotics
  },
  {
    id: 21,
    company: "NidhiPay",
    category: "Fintech",
    location: "Kolkata, India",
    date: "2026-09-24",
    readTime: "4 min read",
    title: "Making everyday savings simpler and more rewarding.",
    description:
      "NidhiPay introduces a new savings experience for everyday users.",
    image: sampleImages.fintech[1]
  },
  {
    id: 22,
    company: "WindWorks",
    category: "CleanTech",
    location: "Coimbatore, India",
    date: "2026-09-21",
    readTime: "8 min read",
    title: "Smaller wind turbines for local power generation.",
    description:
      "WindWorks is developing compact turbines for communities and campuses.",
    image: sampleImages.cleanTech[1]
  },
  {
    id: 23,
    company: "SwasthyaAI",
    category: "HealthTech",
    location: "Bengaluru, India",
    date: "2026-09-18",
    readTime: "5 min read",
    title: "Supporting doctors with faster, clearer insights.",
    description:
      "SwasthyaAI is building decision-support tools for healthcare teams.",
    image: sampleImages.health
  },
  {
    id: 24,
    company: "CodeSutra",
    category: "AI & SaaS",
    location: "Noida, India",
    date: "2026-09-15",
    readTime: "5 min read",
    title: "Helping developers ship quality software faster.",
    description:
      "CodeSutra announces a new platform for modern software teams.",
    image: sampleImages.saas[1]
  },
  {
    id: 25,
    company: "AnnDaata Labs",
    category: "Agriculture",
    location: "Ludhiana, India",
    date: "2026-09-12",
    readTime: "6 min read",
    title: "Smarter storage to reduce crop waste.",
    description:
      "AnnDaata Labs shares new ideas for protecting harvests after the season.",
    image: sampleImages.agriculture[1]
  },
  {
    id: 26,
    company: "FreightFlow",
    category: "Logistics",
    location: "Mumbai, India",
    date: "2026-09-09",
    readTime: "7 min read",
    title: "One dashboard for every shipment.",
    description:
      "FreightFlow introduces shipment tracking built for growing exporters.",
    image: sampleImages.logistics
  },
  {
    id: 27,
    company: "MechaMind",
    category: "AI & Robotics",
    location: "Ahmedabad, India",
    date: "2026-09-06",
    readTime: "5 min read",
    title: "Giving machines the ability to learn on the job.",
    description:
      "MechaMind is developing adaptive software for industrial machines.",
    image: sampleImages.robotics
  },
  {
    id: 28,
    company: "Rupeeva",
    category: "Fintech",
    location: "Gurugram, India",
    date: "2026-09-03",
    readTime: "4 min read",
    title: "Clearer credit choices for first-time borrowers.",
    description:
      "Rupeeva launches tools that make borrowing easier to understand.",
    image: sampleImages.fintech[0]
  },
  {
    id: 29,
    company: "BioGrid Energy",
    category: "CleanTech",
    location: "Surat, India",
    date: "2026-08-31",
    readTime: "6 min read",
    title: "Turning waste into reliable local energy.",
    description:
      "BioGrid Energy is expanding its waste-to-energy technology.",
    image: sampleImages.cleanTech[2]
  },
  {
    id: 30,
    company: "VaidyaLink",
    category: "HealthTech",
    location: "Lucknow, India",
    date: "2026-08-28",
    readTime: "5 min read",
    title: "Bringing specialist advice closer to smaller towns.",
    description:
      "VaidyaLink introduces remote consultation tools for local clinics.",
    image: sampleImages.health
  },
  {
    id: 31,
    company: "CloudSaathi",
    category: "AI & SaaS",
    location: "Pune, India",
    date: "2026-08-25",
    readTime: "6 min read",
    title: "Cloud tools designed for first-time businesses.",
    description:
      "CloudSaathi shares a simpler way for small teams to move online.",
    image: sampleImages.saas[0]
  },
  {
    id: 32,
    company: "Beej Technologies",
    category: "Agriculture",
    location: "Bhopal, India",
    date: "2026-08-22",
    readTime: "7 min read",
    title: "Better seed decisions through better information.",
    description:
      "Beej Technologies is building data tools for seed selection.",
    image: sampleImages.agriculture[0]
  },
  {
    id: 33,
    company: "LastMile Labs",
    category: "Logistics",
    location: "Chennai, India",
    date: "2026-08-19",
    readTime: "5 min read",
    title: "Making the final step of delivery more reliable.",
    description:
      "LastMile Labs introduces new tools for city delivery teams.",
    image: sampleImages.logistics
  },
  {
    id: 34,
    company: "AutomatIQ",
    category: "AI & Robotics",
    location: "Gurugram, India",
    date: "2026-08-16",
    readTime: "6 min read",
    title: "Practical automation for everyday operations.",
    description:
      "AutomatIQ shares its approach to simple, dependable automation.",
    image: sampleImages.robotics
  },
  {
    id: 35,
    company: "TrustLedger",
    category: "Fintech",
    location: "Bengaluru, India",
    date: "2026-08-13",
    readTime: "5 min read",
    title: "Making business accounts easier to trust and verify.",
    description:
      "TrustLedger is developing transparent record tools for businesses.",
    image: sampleImages.fintech[1]
  },
  {
    id: 36,
    company: "EcoCharge",
    category: "CleanTech",
    location: "Kochi, India",
    date: "2026-08-10",
    readTime: "6 min read",
    title: "Expanding convenient charging for electric vehicles.",
    description:
      "EcoCharge announces new charging solutions for cities and highways.",
    image: sampleImages.cleanTech[1]
  },
  {
    id: 37,
    company: "MediTrack",
    category: "HealthTech",
    location: "Jaipur, India",
    date: "2026-08-07",
    readTime: "4 min read",
    title: "Keeping medicine supplies organised and visible.",
    description:
      "MediTrack introduces inventory tools for pharmacies and clinics.",
    image: sampleImages.health
  },
  {
    id: 38,
    company: "InsightKart",
    category: "AI & SaaS",
    location: "Hyderabad, India",
    date: "2026-08-04",
    readTime: "5 min read",
    title: "Understanding customers with simple, helpful reports.",
    description:
      "InsightKart launches reporting tools for online sellers.",
    image: sampleImages.saas[1]
  },
  {
    id: 39,
    company: "Mitti Robotics",
    category: "Agriculture",
    location: "Nagpur, India",
    date: "2026-08-01",
    readTime: "6 min read",
    title: "Robotic helpers for small and mid-sized farms.",
    description:
      "Mitti Robotics is developing field robots for everyday farm work.",
    image: sampleImages.agriculture[1]
  },
  {
    id: 40,
    company: "PortLink",
    category: "Logistics",
    location: "Visakhapatnam, India",
    date: "2026-07-29",
    readTime: "7 min read",
    title: "Faster coordination between ports and transporters.",
    description:
      "PortLink introduces a shared platform for cargo movement planning.",
    image: sampleImages.logistics
  },

  /* ---------- Sample releases 41-80 (replace with real ones) ---------- */

  {
    id: 41,
    company: "Sahaya Robotics",
    category: "AI & Robotics",
    location: "Pune, India",
    date: "2026-07-26",
    readTime: "4 min read",
    title: "Assistive robots for busy warehouses.",
    description:
      "Sahaya Robotics introduces helper robots designed for fast-moving warehouse teams.",
    image: sampleImages.robotics
  },
  {
    id: 42,
    company: "DrishtiVision",
    category: "AI & Robotics",
    location: "Bengaluru, India",
    date: "2026-07-23",
    readTime: "7 min read",
    title: "Computer vision that spots defects early.",
    description:
      "DrishtiVision shares a new inspection system for manufacturing lines.",
    image: sampleImages.robotics
  },
  {
    id: 43,
    company: "Karmayogi Bots",
    category: "AI & Robotics",
    location: "Chennai, India",
    date: "2026-07-20",
    readTime: "10 min read",
    title: "Practical robots for small workshops.",
    description:
      "Karmayogi Bots is building affordable automation for local workshops.",
    image: sampleImages.robotics
  },
  {
    id: 44,
    company: "AeroMech Labs",
    category: "AI & Robotics",
    location: "Hyderabad, India",
    date: "2026-07-17",
    readTime: "6 min read",
    title: "Lighter, smarter machines for tough environments.",
    description:
      "AeroMech Labs announces new materials-led designs for field robots.",
    image: sampleImages.robotics
  },
  {
    id: 45,
    company: "ThinkSutra Robotics",
    category: "AI & Robotics",
    location: "Delhi, India",
    date: "2026-07-14",
    readTime: "9 min read",
    title: "Teaching robots to understand everyday instructions.",
    description:
      "ThinkSutra Robotics shares progress on natural-language robot control.",
    image: sampleImages.robotics
  },
  {
    id: 46,
    company: "Yantra Works",
    category: "AI & Robotics",
    location: "Rajkot, India",
    date: "2026-07-11",
    readTime: "5 min read",
    title: "Automation that grows with your factory.",
    description:
      "Yantra Works launches modular automation kits for growing manufacturers.",
    image: sampleImages.robotics
  },
  {
    id: 47,
    company: "Sangam Cloud",
    category: "AI & SaaS",
    location: "Pune, India",
    date: "2026-07-08",
    readTime: "8 min read",
    title: "One workspace for every team.",
    description:
      "Sangam Cloud introduces a shared workspace for fast-moving teams.",
    image: sampleImages.saas[0]
  },
  {
    id: 48,
    company: "NotifyKart",
    category: "AI & SaaS",
    location: "Mumbai, India",
    date: "2026-07-05",
    readTime: "4 min read",
    title: "Smarter customer messages that people actually read.",
    description:
      "NotifyKart launches messaging tools for online businesses.",
    image: sampleImages.saas[1]
  },
  {
    id: 49,
    company: "FormaFlow",
    category: "AI & SaaS",
    location: "Bengaluru, India",
    date: "2026-07-02",
    readTime: "7 min read",
    title: "Turning paperwork into simple digital forms.",
    description:
      "FormaFlow announces a no-code form builder for operations teams.",
    image: sampleImages.saas[0]
  },
  {
    id: 50,
    company: "Chitra Analytics",
    category: "AI & SaaS",
    location: "Kolkata, India",
    date: "2026-06-29",
    readTime: "10 min read",
    title: "Making dashboards easy for everyone.",
    description:
      "Chitra Analytics shares a simpler way to explore business data.",
    image: sampleImages.saas[1]
  },
  {
    id: 51,
    company: "TeamSetu",
    category: "AI & SaaS",
    location: "Chandigarh, India",
    date: "2026-06-26",
    readTime: "6 min read",
    title: "Helping remote teams stay in sync.",
    description:
      "TeamSetu introduces planning tools for distributed teams.",
    image: sampleImages.saas[0]
  },
  {
    id: 52,
    company: "PlanPilot",
    category: "AI & SaaS",
    location: "Noida, India",
    date: "2026-06-23",
    readTime: "9 min read",
    title: "Project planning without the spreadsheets.",
    description:
      "PlanPilot launches a visual planner for small businesses.",
    image: sampleImages.saas[1]
  },
  {
    id: 53,
    company: "Bima Bridge",
    category: "Fintech",
    location: "Mumbai, India",
    date: "2026-06-20",
    readTime: "5 min read",
    title: "Making insurance simple to compare and buy.",
    description:
      "Bima Bridge introduces a clearer way to choose insurance.",
    image: sampleImages.fintech[0]
  },
  {
    id: 54,
    company: "KoshPay",
    category: "Fintech",
    location: "Delhi, India",
    date: "2026-06-17",
    readTime: "8 min read",
    title: "Faster payouts for freelancers and creators.",
    description:
      "KoshPay announces instant payout tools for independent workers.",
    image: sampleImages.fintech[1]
  },
  {
    id: 55,
    company: "Udhaar Labs",
    category: "Fintech",
    location: "Jaipur, India",
    date: "2026-06-14",
    readTime: "4 min read",
    title: "Fairer credit for local shops.",
    description:
      "Udhaar Labs is building digital credit tools for neighbourhood retailers.",
    image: sampleImages.fintech[0]
  },
  {
    id: 56,
    company: "WealthNest",
    category: "Fintech",
    location: "Bengaluru, India",
    date: "2026-06-11",
    readTime: "7 min read",
    title: "Helping young investors start with confidence.",
    description:
      "WealthNest launches guided investing for first-time investors.",
    image: sampleImages.fintech[1]
  },
  {
    id: 57,
    company: "Ledgerly India",
    category: "Fintech",
    location: "Pune, India",
    date: "2026-06-08",
    readTime: "10 min read",
    title: "Bookkeeping that keeps itself up to date.",
    description:
      "Ledgerly India introduces automated bookkeeping for small firms.",
    image: sampleImages.fintech[0]
  },
  {
    id: 58,
    company: "SafePe",
    category: "Fintech",
    location: "Hyderabad, India",
    date: "2026-06-05",
    readTime: "6 min read",
    title: "Safer digital payments for every household.",
    description:
      "SafePe shares new fraud-protection features for everyday payments.",
    image: sampleImages.fintech[1]
  },
  {
    id: 59,
    company: "Prakash Power",
    category: "CleanTech",
    location: "Ahmedabad, India",
    date: "2026-06-02",
    readTime: "9 min read",
    title: "Smarter storage for renewable energy.",
    description:
      "Prakash Power is developing storage systems for solar and wind.",
    image: sampleImages.cleanTech[0]
  },
  {
    id: 60,
    company: "AqaGrid",
    category: "CleanTech",
    location: "Chennai, India",
    date: "2026-05-30",
    readTime: "5 min read",
    title: "Cleaner water with less energy.",
    description:
      "AqaGrid announces efficient water treatment technology.",
    image: sampleImages.cleanTech[1]
  },
  {
    id: 61,
    company: "HaritEnergy",
    category: "CleanTech",
    location: "Bhubaneswar, India",
    date: "2026-05-27",
    readTime: "8 min read",
    title: "Community energy projects built to last.",
    description:
      "HaritEnergy shares its plan for village-scale clean energy.",
    image: sampleImages.cleanTech[2]
  },
  {
    id: 62,
    company: "ReCycle Mitra",
    category: "CleanTech",
    location: "Indore, India",
    date: "2026-05-24",
    readTime: "4 min read",
    title: "Making recycling easier for cities.",
    description:
      "ReCycle Mitra introduces tools to track and sort urban waste.",
    image: sampleImages.cleanTech[0]
  },
  {
    id: 63,
    company: "Urja Stack",
    category: "CleanTech",
    location: "Bengaluru, India",
    date: "2026-05-21",
    readTime: "7 min read",
    title: "Energy monitoring for homes and offices.",
    description:
      "Urja Stack launches simple tools to understand energy use.",
    image: sampleImages.cleanTech[1]
  },
  {
    id: 64,
    company: "BioBrick",
    category: "CleanTech",
    location: "Nagpur, India",
    date: "2026-05-18",
    readTime: "10 min read",
    title: "Greener building materials from farm waste.",
    description:
      "BioBrick is turning agricultural waste into construction materials.",
    image: sampleImages.cleanTech[2]
  },
  {
    id: 65,
    company: "Arogya Loop",
    category: "HealthTech",
    location: "Pune, India",
    date: "2026-05-15",
    readTime: "6 min read",
    title: "Helping patients stay on track after treatment.",
    description:
      "Arogya Loop introduces follow-up care tools for clinics.",
    image: sampleImages.health
  },
  {
    id: 66,
    company: "NidanAI",
    category: "HealthTech",
    location: "Delhi, India",
    date: "2026-05-12",
    readTime: "9 min read",
    title: "Faster screening support for diagnostic labs.",
    description:
      "NidanAI shares new tools to help labs review results.",
    image: sampleImages.health
  },
  {
    id: 67,
    company: "Sanjeevani Labs",
    category: "HealthTech",
    location: "Hyderabad, India",
    date: "2026-05-09",
    readTime: "5 min read",
    title: "Affordable diagnostics, closer to home.",
    description:
      "Sanjeevani Labs is expanding home testing services.",
    image: sampleImages.health
  },
  {
    id: 68,
    company: "CareKart Health",
    category: "HealthTech",
    location: "Mumbai, India",
    date: "2026-05-06",
    readTime: "8 min read",
    title: "Simplifying health records for families.",
    description:
      "CareKart Health launches a shared record tool for families.",
    image: sampleImages.health
  },
  {
    id: 69,
    company: "PulseSetu",
    category: "HealthTech",
    location: "Kochi, India",
    date: "2026-05-03",
    readTime: "4 min read",
    title: "Remote monitoring made simple for patients.",
    description:
      "PulseSetu introduces easy-to-use remote monitoring devices.",
    image: sampleImages.health
  },
  {
    id: 70,
    company: "DentaSmart",
    category: "HealthTech",
    location: "Surat, India",
    date: "2026-04-30",
    readTime: "7 min read",
    title: "Smarter dental care through better technology.",
    description:
      "DentaSmart shares new technology for dental clinics.",
    image: sampleImages.health
  },
  {
    id: 71,
    company: "Fasal Mitra",
    category: "Agriculture",
    location: "Karnal, India",
    date: "2026-04-27",
    readTime: "10 min read",
    title: "Earlier warnings for crop health.",
    description:
      "Fasal Mitra introduces crop monitoring for small farms.",
    image: sampleImages.agriculture[0]
  },
  {
    id: 72,
    company: "Jal Kisan",
    category: "Agriculture",
    location: "Aurangabad, India",
    date: "2026-04-24",
    readTime: "6 min read",
    title: "Saving water with smarter irrigation.",
    description:
      "Jal Kisan is developing irrigation tools that use less water.",
    image: sampleImages.agriculture[1]
  },
  {
    id: 73,
    company: "GreenKheti",
    category: "Agriculture",
    location: "Raipur, India",
    date: "2026-04-21",
    readTime: "9 min read",
    title: "Organic farming support, made practical.",
    description:
      "GreenKheti launches guidance tools for organic farmers.",
    image: sampleImages.agriculture[0]
  },
  {
    id: 74,
    company: "Pashu Sathi",
    category: "Agriculture",
    location: "Anand, India",
    date: "2026-04-18",
    readTime: "5 min read",
    title: "Better care for livestock with simple tools.",
    description:
      "Pashu Sathi introduces health tracking for dairy farms.",
    image: sampleImages.agriculture[1]
  },
  {
    id: 75,
    company: "Mandi Link",
    category: "Agriculture",
    location: "Patna, India",
    date: "2026-04-15",
    readTime: "8 min read",
    title: "Connecting farmers to fair markets.",
    description:
      "Mandi Link is building a simple marketplace for farm produce.",
    image: sampleImages.agriculture[0]
  },
  {
    id: 76,
    company: "CargoSetu",
    category: "Logistics",
    location: "Kolkata, India",
    date: "2026-04-12",
    readTime: "4 min read",
    title: "A smoother path from warehouse to doorstep.",
    description:
      "CargoSetu announces new coordination tools for transporters.",
    image: sampleImages.logistics
  },
  {
    id: 77,
    company: "Gati Labs",
    category: "Logistics",
    location: "Gurugram, India",
    date: "2026-04-09",
    readTime: "7 min read",
    title: "Predicting delays before they happen.",
    description:
      "Gati Labs shares forecasting tools for delivery networks.",
    image: sampleImages.logistics
  },
  {
    id: 78,
    company: "WareWise",
    category: "Logistics",
    location: "Bengaluru, India",
    date: "2026-04-06",
    readTime: "10 min read",
    title: "Smarter warehouses with less guesswork.",
    description:
      "WareWise introduces inventory tools for busy warehouses.",
    image: sampleImages.logistics
  },
  {
    id: 79,
    company: "TruckMitra",
    category: "Logistics",
    location: "Nagpur, India",
    date: "2026-04-03",
    readTime: "6 min read",
    title: "Better loads for every trip.",
    description:
      "TruckMitra is helping transporters find return loads.",
    image: sampleImages.logistics
  },
  {
    id: 80,
    company: "ColdPath",
    category: "Logistics",
    location: "Pune, India",
    date: "2026-03-31",
    readTime: "9 min read",
    title: "Keeping fresh goods fresh on the road.",
    description:
      "ColdPath introduces monitoring for cold-chain deliveries.",
    image: sampleImages.logistics
  }
];
