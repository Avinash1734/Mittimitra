// MittiMitra Soil Recommendation Engine
// Contains Dr. PDKV approved logical equations & standard crop RDF values

// Default Crop RDF and scheduling configurations
export const defaultCropConfigs = {
  cotton_rainfed: {
    name: "Cotton (Rainfed)",
    rdfN: 80, rdfP: 40, rdfK: 40, // kg/ha
    organicManure: 10, // tons/ha
    biofertilizers: ["Azotobacter", "Phosphate Solubilizing Bacteria (PSB)"],
    splits: [
      { stage: "Basal (At Sowing)", NPercent: 20, PPercent: 100, KPercent: 100, note: "Mix well with soil in furrows before sowing." },
      { stage: "First Top Dressing (30 Days)", NPercent: 40, PPercent: 0, KPercent: 0, note: "Apply at vegetative stage when soil has sufficient moisture." },
      { stage: "Second Top Dressing (60 Days)", NPercent: 40, PPercent: 0, KPercent: 0, note: "Apply at flowering/boll development stage." }
    ]
  },
  cotton_irrigated: {
    name: "Cotton (Irrigated)",
    rdfN: 100, rdfP: 50, rdfK: 50, // kg/ha
    organicManure: 12, // tons/ha
    biofertilizers: ["Azotobacter", "Phosphate Solubilizing Bacteria (PSB)"],
    splits: [
      { stage: "Basal (At Sowing)", NPercent: 20, PPercent: 100, KPercent: 100, note: "Apply at sowing time." },
      { stage: "First Top Dressing (30 Days)", NPercent: 40, PPercent: 0, KPercent: 0, note: "Apply at early vegetative stage with irrigation." },
      { stage: "Second Top Dressing (60 Days)", NPercent: 40, PPercent: 0, KPercent: 0, note: "Apply at squaring/flowering stage." }
    ]
  },
  soybean: {
    name: "Soybean",
    rdfN: 30, rdfP: 75, rdfK: 30, // kg/ha
    organicManure: 8, // tons/ha
    biofertilizers: ["Rhizobium", "Phosphate Solubilizing Bacteria (PSB)"],
    splits: [
      { stage: "Basal (At Sowing)", NPercent: 100, PPercent: 100, KPercent: 100, note: "Apply complete dose at the time of sowing. Incorporate well." }
    ]
  },
  pigeon_pea: {
    name: "Pigeon Pea (Tur)",
    rdfN: 25, rdfP: 50, rdfK: 0, // kg/ha
    organicManure: 10, // tons/ha
    biofertilizers: ["Rhizobium", "Phosphate Solubilizing Bacteria (PSB)"],
    splits: [
      { stage: "Basal (At Sowing)", NPercent: 100, PPercent: 100, KPercent: 100, note: "Apply complete dose at sowing in rows." }
    ]
  },
  wheat_irrigated: {
    name: "Wheat (Irrigated)",
    rdfN: 120, rdfP: 60, rdfK: 60, // kg/ha
    organicManure: 10, // tons/ha
    biofertilizers: ["Azotobacter", "Phosphate Solubilizing Bacteria (PSB)"],
    splits: [
      { stage: "Basal (At Sowing)", NPercent: 50, PPercent: 100, KPercent: 100, note: "Apply half N and full P & K at sowing." },
      { stage: "First Top Dressing (21 Days)", NPercent: 25, PPercent: 0, KPercent: 0, note: "Apply at Crown Root Initiation (CRI) stage before first irrigation." },
      { stage: "Second Top Dressing (45 Days)", NPercent: 25, PPercent: 0, KPercent: 0, note: "Apply at jointing stage along with second irrigation." }
    ]
  },
  chickpea: {
    name: "Chickpea (Gram)",
    rdfN: 25, rdfP: 50, rdfK: 30, // kg/ha
    organicManure: 6, // tons/ha
    biofertilizers: ["Rhizobium", "Phosphate Solubilizing Bacteria (PSB)"],
    splits: [
      { stage: "Basal (At Sowing)", NPercent: 100, PPercent: 100, KPercent: 100, note: "Apply complete recommended dose at sowing time." }
    ]
  },
  mandarin_orange: {
    name: "Nagpur Mandarin (Per Mature Tree)",
    rdfN: 600, rdfP: 200, rdfK: 100, // GRAMS per mature tree
    isOrchard: true,
    organicManure: 50, // kg/tree
    biofertilizers: ["Azotobacter", "Phosphate Solubilizing Bacteria (PSB)", "VAM (Mycorrhiza)"],
    splits: [
      { stage: "Ambe Bahar (Jan-Feb)", NPercent: 50, PPercent: 100, KPercent: 100, note: "Apply along with FYM during Bahar treatment before watering." },
      { stage: "Mrig Bahar / Monsoon (June-July)", NPercent: 50, PPercent: 0, KPercent: 0, note: "Apply remaining half Nitrogen after fruit set starts." }
    ]
  }
};

// Default Nutrient Ranges & Thresholds
export const defaultThresholds = {
  N: { low: 280, high: 560 }, // kg/ha
  P: { low: 14, high: 28 },    // kg/ha
  K: { low: 140, high: 280 }   // kg/ha
};

// Rate correction multipliers based on ratings
export const rateAdjustments = {
  low: 1.25,     // Deficiency needs 25% extra nutrients
  medium: 1.00,  // Standard recommended dose
  high: 0.75     // Sufficient levels allow 25% reduction
};

/**
 * Calculates nutrient rating (Low, Medium, High)
 */
export function getNutrientRating(value, parameter, thresholds = defaultThresholds) {
  const range = thresholds[parameter];
  if (!range) return "medium";
  if (value < range.low) return "low";
  if (value > range.high) return "high";
  return "medium";
}

/**
 * Calculates fertilizer and amendment recommendations based on soil test
 */
export function calculateRecommendation(soilData, cropKey, customCropConfigs = null, customThresholds = null) {
  const cropConfigs = customCropConfigs || defaultCropConfigs;
  const thresholds = customThresholds || defaultThresholds;
  const crop = cropConfigs[cropKey];

  if (!crop) {
    throw new Error(`Crop config not found for key: ${cropKey}`);
  }

  // 1. Get rating for primary nutrients
  const ratingN = getNutrientRating(soilData.N, 'N', thresholds);
  const ratingP = getNutrientRating(soilData.P, 'P', thresholds);
  const ratingK = getNutrientRating(soilData.K, 'K', thresholds);

  // 2. Determine correction factors
  const factorN = rateAdjustments[ratingN];
  const factorP = rateAdjustments[ratingP];
  const factorK = rateAdjustments[ratingK];

  // 3. Compute adjusted NPK doses (in kg/ha, or grams/tree for orchard)
  const baseN = crop.rdfN;
  const baseP = crop.rdfP;
  const baseK = crop.rdfK;

  const recN = Math.round(baseN * factorN);
  const recP = Math.round(baseP * factorP);
  const recK = Math.round(baseK * factorK);

  // 4. Convert NPK requirements into commercial fertilizers per ACRE (straight fertilizers: Urea, SSP, MOP)
  // Conversion factors:
  // 1 Hectare = 2.471 Acres.
  // Standard bags are 50 kg.
  // - Urea: 46% Nitrogen
  // - SSP: 16% Phosphorus (P2O5)
  // - MOP: 60% Potassium (K2O)
  
  let commercialBags = {};
  
  if (crop.isOrchard) {
    // For Nagpur Mandarin, RDF is given in grams per tree.
    // Let's assume standard density: 277 trees per hectare (~112 trees per acre) at 6m x 6m spacing.
    // 1 Tree requires recN grams of N, recP grams of P2O5, recK grams of K2O.
    // Commercial fertilizer required per tree (in grams):
    // Urea (g/tree) = recN / 0.46
    // SSP (g/tree) = recP / 0.16
    // MOP (g/tree) = recK / 0.60
    
    const ureaG = Math.round(recN / 0.46);
    const sspG = Math.round(recP / 0.16);
    const mopG = Math.round(recK / 0.60);

    commercialBags = {
      unit: "grams per tree",
      urea: ureaG,
      ssp: sspG,
      mop: mopG,
      note: "For young trees under 5 years, apply 1/4th to 1/2 of this mature dose."
    };
  } else {
    // Crop is field crop, calculate in kg/acre
    // Adjusted RDF in kg/acre:
    const recN_acre = recN * 0.4047;
    const recP_acre = recP * 0.4047;
    const recK_acre = recK * 0.4047;

    // Commercial fertilizer weight in kg/acre:
    const ureaKg = Math.round(recN_acre / 0.46);
    const sspKg = Math.round(recP_acre / 0.16);
    const mopKg = Math.round(recK_acre / 0.60);

    // Converted to bags (50kg each)
    const ureaBags = parseFloat((ureaKg / 50).toFixed(1));
    const sspBags = parseFloat((sspKg / 50).toFixed(1));
    const mopBags = parseFloat((mopKg / 50).toFixed(1));

    commercialBags = {
      unit: "bags per acre (50kg bags)",
      urea: ureaBags,
      ssp: sspBags,
      mop: mopBags,
      ureaKg: ureaKg,
      sspKg: sspKg,
      mopKg: mopKg,
      note: "Calculated for straight fertilizers. Split application recommended as detailed below."
    };
  }

  // 5. Stage-wise splits calculation
  const splitSchedules = crop.splits.map(split => {
    const nVal = crop.isOrchard 
      ? Math.round((recN * split.NPercent) / 100)
      : Math.round((recN * 0.4047 * split.NPercent) / 100);
    const pVal = crop.isOrchard 
      ? Math.round((recP * split.PPercent) / 100)
      : Math.round((recP * 0.4047 * split.PPercent) / 100);
    const kVal = crop.isOrchard 
      ? Math.round((recK * split.KPercent) / 100)
      : Math.round((recK * 0.4047 * split.KPercent) / 100);

    // Calculate actual fertilizer split quantities (Urea, SSP, MOP)
    const uVal = Math.round(nVal / 0.46);
    const sVal = Math.round(pVal / 0.16);
    const mVal = Math.round(kVal / 0.60);

    return {
      stageName: split.stage,
      NPercent: split.NPercent,
      PPercent: split.PPercent,
      KPercent: split.KPercent,
      nKg: nVal,
      pKg: pVal,
      kKg: kVal,
      urea: uVal,
      ssp: sVal,
      mop: mVal,
      note: split.note
    };
  });

  // 6. Soil Amendment Recommendation
  let amendment = {
    needed: false,
    type: "None",
    dose: 0, // tons/ha
    note: "Soil pH is within normal range."
  };

  const ph = parseFloat(soilData.pH);
  const caco3 = parseFloat(soilData.caco3 || 0);

  if (ph < 6.5) {
    amendment.needed = true;
    amendment.type = "Lime (Agricultural Limestone)";
    if (ph < 5.5) {
      amendment.dose = 4.0; // tons/ha
      amendment.note = "Soil is strongly acidic. Apply agricultural lime 15-20 days before sowing, mix well during land preparation.";
    } else {
      amendment.dose = 2.0; // tons/ha
      amendment.note = "Soil is moderately acidic. Apply agricultural lime and mix well during field preparation.";
    }
  } else if (ph > 7.8) {
    amendment.needed = true;
    amendment.type = "Gypsum";
    if (caco3 > 5) {
      amendment.dose = 3.0; // tons/ha
      amendment.note = "Soil is alkaline & calcareous (CaCO3 > 5%). Apply agricultural grade Gypsum during land preparation. Use Sulphur-containing fertilizers (like SSP and Ammonium Sulphate) for better results.";
    } else {
      amendment.dose = 1.5; // tons/ha
      amendment.note = "Soil is alkaline. Apply gypsum and ensure proper drainage. Use organic mulches and FYM to lower pH.";
    }
  }

  // 7. Micronutrient recommendation
  const micronutrients = [];
  const microFields = [
    { key: "Zn", name: "Zinc (Zn)", critical: 0.6, dose: "Zinc Sulphate @ 25 kg/ha", note: "Apply once in two years. Do not mix directly with phosphatic fertilizers (SSP)." },
    { key: "Fe", name: "Iron (Fe)", critical: 4.5, dose: "Ferrous Sulphate @ 25 kg/ha", note: "Apply if foliar yellowing is observed, or mix with organic manure at sowing." },
    { key: "Mn", name: "Manganese (Mn)", critical: 2.0, dose: "Manganese Sulphate @ 15 kg/ha", note: "Apply if soil test shows deficiency." },
    { key: "Cu", name: "Copper (Cu)", critical: 0.2, dose: "Copper Sulphate @ 10 kg/ha", note: "Rarely deficient in Vidarbha soils. Apply only if verified deficient." },
    { key: "B", name: "Boron (B)", critical: 0.5, dose: "Borax @ 5 kg/ha", note: "Apply to soil at sowing or foliar spray of Solubor (0.2%) at vegetative and flowering stage." }
  ];

  microFields.forEach(field => {
    const val = parseFloat(soilData[field.key]);
    if (!isNaN(val) && val < field.critical) {
      micronutrients.push({
        parameter: field.name,
        value: val,
        critical: field.critical,
        status: "Deficient",
        recommendation: field.dose,
        note: field.note
      });
    }
  });

  // 8. General Precautions and Advisory Notes
  const precautions = [
    "Always apply chemical fertilizers when there is adequate moisture in the soil.",
    "Place fertilizers 5-8 cm below and to the side of the seed for maximum efficiency (placement method).",
    "Incorporate organic manures (FYM/Compost) at least 15 days before sowing to improve soil physical structure and microbial activity."
  ];
  
  if (soilData.EC > 1.2) {
    precautions.push("Soil electrical conductivity is elevated. Avoid waterlogging, ensure proper field drainage, and use organic matter/mulching.");
  }
  if (cropKey === 'soybean' || cropKey === 'pigeon_pea') {
    precautions.push("Since this is a legume crop, treat seeds with Rhizobium culture (250g per 10kg seed) and PSB before sowing.");
  } else {
    precautions.push("Treat seeds with Azotobacter and PSB culture before sowing to enhance nitrogen fixation and phosphate solubilization.");
  }

  return {
    cropName: crop.name,
    isOrchard: !!crop.isOrchard,
    soilRatings: {
      N: ratingN,
      P: ratingP,
      K: ratingK
    },
    rawRDF: {
      N: crop.rdfN,
      P: crop.rdfP,
      K: crop.rdfK
    },
    adjustedRDF: {
      N: recN,
      P: recP,
      K: recK,
      unit: crop.isOrchard ? "g/tree" : "kg/ha"
    },
    commercialBags,
    splits: splitSchedules,
    amendment,
    micronutrients,
    organicManure: crop.isOrchard ? `${crop.organicManure} kg/tree` : `${crop.organicManure} tons/ha`,
    biofertilizers: crop.biofertilizers,
    precautions
  };
}

/**
 * Generates local language Marathi advisory message template
 */
export function generateMarathiAdvisory(farmerName, cropName, recs, soilData) {
  const ureaText = recs.isOrchard ? `${recs.commercialBags.urea} ग्रॅम प्रति झाड` : `${recs.commercialBags.urea} बॅग प्रति एकर`;
  const sspText = recs.isOrchard ? `${recs.commercialBags.ssp} ग्रॅम प्रति झाड` : `${recs.commercialBags.ssp} बॅग प्रति एकर`;
  const mopText = recs.isOrchard ? `${recs.commercialBags.mop} ग्रॅम प्रति झाड` : `${recs.commercialBags.mop} बॅग प्रति एकर`;

  let splitsText = "";
  recs.splits.forEach(s => {
    splitsText += `\n- *${s.stageName}:* युरिया: ${recs.isOrchard ? s.urea + ' ग्रॅम' : s.urea + ' किलो'}, एसएसपी: ${recs.isOrchard ? s.ssp + ' ग्रॅम' : s.ssp + ' किलो'}, एमओपी: ${recs.isOrchard ? s.mop + ' ग्रॅम' : s.mop + ' किलो'} प्रति ${recs.isOrchard ? 'झाड' : 'एकर'}. (${s.note})`;
  });

  let amendmentText = "";
  if (recs.amendment.needed) {
    amendmentText = `\n\n*माती सुधारणा सल्ला (Soil Amendment):* ${recs.amendment.type} @ ${recs.amendment.dose} टन/हेक्टर वापरावे. ${recs.amendment.note}`;
  }

  let microText = "";
  if (recs.micronutrients.length > 0) {
    microText = `\n\n*सूक्ष्म अन्नद्रव्ये शिफारस:*`;
    recs.micronutrients.forEach(m => {
      microText += `\n- ${m.parameter}: कमतरता आढळली. उपाय: ${m.recommendation}`;
    });
  }

  return `*मृदा आरोग्य व खत सल्ला - मिट्टी मित्र (MittiMitra)*
प्रिय शेतकरी *${farmerName}*, डॉ. पंजाबराव देशमुख कृषी विद्यापीठ (PDKV), अकोला आणि रिलायन्स फाउंडेशनच्या वतीने नमस्कार.

आपल्या शेतातील माती तपासणी अहवालानुसार *${cropName}* पिकासाठी खालीलप्रमाणे खतांची मात्रा देण्याची शिफारस करण्यात येत आहे:

*१. एकूण खत मात्रा शिफारस (प्रति ${recs.isOrchard ? 'झाड' : 'एकर'}):*
- *युरिया (नत्र):* ${ureaText}
- *एसएसपी (स्फुरद):* ${sspText}
- *एमओपी (पालाश):* ${mopText}
- *सेंद्रिय खत (FYM):* ${recs.organicManure}

*२. टप्प्याटप्प्याने खत देण्याचे वेळापत्रक:* ${splitsText} ${amendmentText} ${microText}

*३. महत्त्वाची खबरदारी:*
- रासायनिक खते जमिनीत पुरेशी ओल असतानाच द्यावीत.
- रासायनिक खते बियाण्याखाली ५-८ सें.मी. खोल व बाजूला पडून मिळतील अशी द्यावीत.

*अधिक माहितीसाठी संपर्क:* डॉ. PDKV अकोला माती परीक्षण प्रयोगशाळा किंवा रिलायन्स फाउंडेशन टोल फ्री क्रमांक १८०० ४१९ ८८०० वर संपर्क साधावा.`;
}

/**
 * Generates English advisory message template
 */
export function generateEnglishAdvisory(farmerName, cropName, recs, soilData) {
  const ureaText = recs.isOrchard ? `${recs.commercialBags.urea} g per tree` : `${recs.commercialBags.urea} bags/acre`;
  const sspText = recs.isOrchard ? `${recs.commercialBags.ssp} g per tree` : `${recs.commercialBags.ssp} bags/acre`;
  const mopText = recs.isOrchard ? `${recs.commercialBags.mop} g per tree` : `${recs.commercialBags.mop} bags/acre`;

  let splitsText = "";
  recs.splits.forEach(s => {
    splitsText += `\n- *${s.stageName}:* Urea: ${recs.isOrchard ? s.urea + 'g' : s.urea + ' kg'}, SSP: ${recs.isOrchard ? s.ssp + 'g' : s.ssp + ' kg'}, MOP: ${recs.isOrchard ? s.mop + 'g' : s.mop + ' kg'} per ${recs.isOrchard ? 'tree' : 'acre'}. (${s.note})`;
  });

  let amendmentText = "";
  if (recs.amendment.needed) {
    amendmentText = `\n\n*Soil Amendment:* Apply ${recs.amendment.type} @ ${recs.amendment.dose} tons/ha. ${recs.amendment.note}`;
  }

  let microText = "";
  if (recs.micronutrients.length > 0) {
    microText = `\n\n*Micronutrient Recommendation:*`;
    recs.micronutrients.forEach(m => {
      microText += `\n- ${m.parameter}: Deficient. Action: ${m.recommendation}`;
    });
  }

  return `*Soil Health & Crop Advisory - MittiMitra*
Dear Farmer *${farmerName}*, greetings from Dr. PDKV, Akola and Reliance Foundation.

Based on your soil test report, the following fertilizer management is recommended for *${cropName}*:

*1. Total Fertilizer Requirement (per ${recs.isOrchard ? 'tree' : 'acre'}):*
- *Urea:* ${ureaText}
- *Single Super Phosphate (SSP):* ${sspText}
- *Muriate of Potash (MOP):* ${mopText}
- *Organic Manure (FYM):* ${recs.organicManure}

*2. Split Application Schedule:* ${splitsText} ${amendmentText} ${microText}

*3. Important Precautions:*
- Apply chemical fertilizers only when there is sufficient moisture in the soil.
- Place fertilizers 5-8 cm below and to the side of the seed.

*For more information, contact:* Dr. PDKV Soil Testing Lab, Akola or call Reliance Foundation Toll-Free helpline: 1800 419 8800.`;
}
