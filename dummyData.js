// MittiMitra Mock Database
// Prepopulated soil test records for Maharashtra (Vidarbha Region)

export const initialRecords = [
  {
    id: "MM-2026-001",
    farmerName: "Anandrao Deshmukh",
    mobile: "9823456789",
    village: "Babhulgaon",
    block: "Babhulgaon",
    district: "Yavatmal",
    state: "Maharashtra",
    surveyNumber: "142/A",
    cropSelected: "cotton_rainfed",
    season: "Kharif",
    irrigationType: "Rainfed",
    sampleId: "S-2026-9811",
    labName: "Central Soil Testing Lab, Dr. PDKV, Akola",
    sampleCollectionDate: "2026-06-10",
    reportGenerationDate: "2026-06-25",
    soilRatings: { N: "low", P: "medium", K: "medium" },
    status: "Approved",
    pH: 7.9,
    EC: 0.28,
    OC: 0.38,
    caco3: 6.2,
    N: 242,
    P: 18.5,
    K: 210,
    Ca: 12.5,
    Mg: 4.8,
    S: 8.5,
    Zn: 0.45,  // Deficient (<0.6)
    Fe: 5.2,
    Mn: 3.1,
    Cu: 0.6,
    B: 0.38,   // Deficient (<0.5)
    Mo: 0.15
  },
  {
    id: "MM-2026-002",
    farmerName: "Sanjay Wankhede",
    mobile: "9945123456",
    village: "Borgaon Manju",
    block: "Akola",
    district: "Akola",
    state: "Maharashtra",
    surveyNumber: "89",
    cropSelected: "soybean",
    season: "Kharif",
    irrigationType: "Rainfed",
    sampleId: "S-2026-9812",
    labName: "Central Soil Testing Lab, Dr. PDKV, Akola",
    sampleCollectionDate: "2026-06-12",
    reportGenerationDate: "2026-06-25",
    status: "Approved",
    pH: 8.2,
    EC: 0.35,
    OC: 0.42,
    caco3: 8.5,
    N: 215,   // Low
    P: 12.0,  // Low
    K: 320,   // High
    Ca: 15.2,
    Mg: 5.1,
    S: 6.8,
    Zn: 0.38,  // Deficient
    Fe: 3.9,   // Deficient (<4.5)
    Mn: 2.8,
    Cu: 0.45,
    B: 0.48,   // Deficient
    Mo: 0.12
  },
  {
    id: "MM-2026-003",
    farmerName: "Rameshwar Kalmegh",
    mobile: "9421898765",
    village: "Tiosa",
    block: "Tiosa",
    district: "Amravati",
    state: "Maharashtra",
    surveyNumber: "213/2",
    cropSelected: "cotton_irrigated",
    season: "Kharif",
    irrigationType: "Irrigated",
    sampleId: "S-2026-9813",
    labName: "KVK Soil Testing Lab, Ghatkhed, Amravati",
    sampleCollectionDate: "2026-06-14",
    reportGenerationDate: "2026-06-26",
    status: "Approved",
    pH: 7.7,
    EC: 0.41,
    OC: 0.52,
    caco3: 4.8,
    N: 295,   // Medium
    P: 22.4,  // Medium
    K: 185,   // Medium
    Ca: 11.2,
    Mg: 3.9,
    S: 12.4,
    Zn: 0.72,
    Fe: 6.1,
    Mn: 4.5,
    Cu: 0.8,
    B: 0.62,
    Mo: 0.18
  },
  {
    id: "MM-2026-004",
    farmerName: "Maroti Shelke",
    mobile: "9890234561",
    village: "Chikhli",
    block: "Chikhli",
    district: "Buldhana",
    state: "Maharashtra",
    surveyNumber: "34",
    cropSelected: "pigeon_pea",
    season: "Kharif",
    irrigationType: "Rainfed",
    sampleId: "S-2026-9814",
    labName: "KVK Soil Testing Lab, Buldhana",
    sampleCollectionDate: "2026-06-11",
    reportGenerationDate: "2026-06-24",
    status: "Approved",
    pH: 8.4,  // Strongly Alkaline
    EC: 0.55,
    OC: 0.31, // Low
    caco3: 9.8, // Very Calcareous
    N: 180,   // Low
    P: 8.5,    // Low
    K: 290,   // High
    Ca: 18.4,
    Mg: 6.2,
    S: 4.5,   // Deficient
    Zn: 0.32,  // Deficient
    Fe: 3.5,   // Deficient
    Mn: 1.9,   // Deficient
    Cu: 0.5,
    B: 0.31,   // Deficient
    Mo: 0.08
  },
  {
    id: "MM-2026-005",
    farmerName: "Vitthalrao Patil",
    mobile: "9420556677",
    village: "Katol",
    block: "Katol",
    district: "Nagpur",
    state: "Maharashtra",
    surveyNumber: "502",
    cropSelected: "mandarin_orange",
    season: "Rabi",
    irrigationType: "Irrigated",
    sampleId: "S-2026-9815",
    labName: "RCST Lab, Katol, Nagpur",
    sampleCollectionDate: "2026-06-08",
    reportGenerationDate: "2026-06-22",
    status: "Approved",
    pH: 7.4,
    EC: 0.18,
    OC: 0.65, // Medium-High
    caco3: 3.2,
    N: 320,   // Medium
    P: 29.5,  // High
    K: 260,   // Medium
    Ca: 10.5,
    Mg: 4.1,
    S: 15.2,
    Zn: 0.58,  // Marginally deficient
    Fe: 8.2,
    Mn: 5.4,
    Cu: 1.2,
    B: 0.55,
    Mo: 0.22
  },
  {
    id: "MM-2026-006",
    farmerName: "Dnyaneshwar Gawande",
    mobile: "9881237645",
    village: "Risod",
    block: "Risod",
    district: "Washim",
    state: "Maharashtra",
    surveyNumber: "77/1",
    cropSelected: "soybean",
    season: "Kharif",
    irrigationType: "Rainfed",
    sampleId: "S-2026-9816",
    labName: "Central Soil Testing Lab, Dr. PDKV, Akola",
    sampleCollectionDate: "2026-06-15",
    reportGenerationDate: "2026-06-27",
    status: "Pending Review",
    pH: 6.2,  // Acidic
    EC: 0.22,
    OC: 0.48,
    caco3: 1.5,
    N: 265,   // Low
    P: 14.8,  // Medium
    K: 155,   // Medium
    Ca: 8.2,
    Mg: 2.9,
    S: 9.8,
    Zn: 0.49,  // Deficient
    Fe: 4.8,
    Mn: 3.5,
    Cu: 0.7,
    B: 0.41,   // Deficient
    Mo: 0.14
  },
  {
    id: "MM-2026-007",
    farmerName: "Bhimrao Kamble",
    mobile: "9860443322",
    village: "Seloo",
    block: "Seloo",
    district: "Wardha",
    state: "Maharashtra",
    surveyNumber: "102/B",
    cropSelected: "wheat_irrigated",
    season: "Rabi",
    irrigationType: "Irrigated",
    sampleId: "S-2026-9817",
    labName: "KVK Soil Testing Lab, Selsura, Wardha",
    sampleCollectionDate: "2026-06-18",
    reportGenerationDate: "2026-06-28",
    status: "Pending Review",
    pH: 8.1,
    EC: 0.48,
    OC: 0.40,
    caco3: 7.5,
    N: 210,   // Low
    P: 10.5,  // Low
    K: 240,   // Medium
    Ca: 14.1,
    Mg: 4.9,
    S: 8.1,
    Zn: 0.35,  // Deficient
    Fe: 4.1,   // Deficient
    Mn: 2.5,
    Cu: 0.5,
    B: 0.46,   // Deficient
    Mo: 0.11
  }
];

export const districtAverages = {
  Akola: { pH: 8.1, OC: 0.44, N: 228, P: 14.2, K: 295 },
  Amravati: { pH: 7.8, OC: 0.49, N: 275, P: 19.8, K: 232 },
  Buldhana: { pH: 8.2, OC: 0.38, N: 198, P: 11.5, K: 280 },
  Yavatmal: { pH: 7.9, OC: 0.41, N: 234, P: 16.4, K: 215 },
  Washim: { pH: 6.8, OC: 0.47, N: 258, P: 15.2, K: 172 },
  Nagpur: { pH: 7.5, OC: 0.58, N: 305, P: 25.4, K: 252 },
  Wardha: { pH: 8.0, OC: 0.43, N: 220, P: 12.8, K: 238 }
};
