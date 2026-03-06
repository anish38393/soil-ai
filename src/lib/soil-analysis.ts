export interface ClimateData {
  temperature: number; // °C
  rainfall: number; // mm/year
  humidity: number; // %
  season: "kharif" | "rabi" | "zaid";
}

export interface SoilData {
  ph: number;
  moisture: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  soil_type?: string;
  climate?: ClimateData;
  location?: { lat: number; lng: number };
}

export interface SoilAnalysisResult {
  status: "good" | "moderate" | "poor";
  score: number;
  details: {
    ph: { value: number; score: number; status: "good" | "moderate" | "poor"; message: string };
    moisture: { value: number; score: number; status: "good" | "moderate" | "poor"; message: string };
    nitrogen: { value: number; score: number; status: "good" | "moderate" | "poor"; message: string };
    phosphorus: { value: number; score: number; status: "good" | "moderate" | "poor"; message: string };
    potassium: { value: number; score: number; status: "good" | "moderate" | "poor"; message: string };
  };
  crops: string[];
  sustainability?: {
    recommended_crop: string;
    sustainability_level: string;
    confidence: number;
    estimated_growth_duration_days: number;
    weather_risk: string;
    weather_data: {
      temperature_avg: number;
      rainfall_forecast: number;
      humidity_avg: number;
      condition: string;
    };
    ai_explanation: string;
  };
  fertilizers: { name: string; type: "organic" | "chemical"; reason: string }[];
  tips: string[];
  climateNote?: string;
}

export function analyzeSoil(data: SoilData): SoilAnalysisResult {
  const scores: Record<string, { score: number; status: "good" | "moderate" | "poor"; message: string }> = {};

  // pH analysis (ideal: 6.0-7.5)
  if (data.ph >= 6.0 && data.ph <= 7.5) {
    scores.ph = { score: 100, status: "good", message: "Optimal pH for most crops" };
  } else if (data.ph >= 5.5 && data.ph <= 8.0) {
    scores.ph = { score: 60, status: "moderate", message: data.ph < 6 ? "Slightly acidic — consider liming" : "Slightly alkaline — add sulfur" };
  } else {
    scores.ph = { score: 20, status: "poor", message: data.ph < 5.5 ? "Too acidic — needs lime amendment" : "Too alkaline — needs sulfur amendment" };
  }

  // Moisture analysis (ideal: 20-60%)
  if (data.moisture >= 20 && data.moisture <= 60) {
    scores.moisture = { score: 100, status: "good", message: "Good moisture retention" };
  } else if (data.moisture >= 10 && data.moisture <= 75) {
    scores.moisture = { score: 55, status: "moderate", message: data.moisture < 20 ? "Low moisture — improve irrigation" : "High moisture — improve drainage" };
  } else {
    scores.moisture = { score: 15, status: "poor", message: data.moisture < 10 ? "Very dry soil — needs irrigation" : "Waterlogged — needs drainage" };
  }

  // Nitrogen (ideal: 20-50 kg/ha)
  if (data.nitrogen >= 20 && data.nitrogen <= 50) {
    scores.nitrogen = { score: 100, status: "good", message: "Adequate nitrogen levels" };
  } else if (data.nitrogen >= 10 && data.nitrogen <= 70) {
    scores.nitrogen = { score: 55, status: "moderate", message: data.nitrogen < 20 ? "Low nitrogen — supplement needed" : "High nitrogen — reduce fertilizer" };
  } else {
    scores.nitrogen = { score: 15, status: "poor", message: data.nitrogen < 10 ? "Nitrogen deficient" : "Nitrogen excess — risk of burn" };
  }

  // Phosphorus (ideal: 15-40 kg/ha)
  if (data.phosphorus >= 15 && data.phosphorus <= 40) {
    scores.phosphorus = { score: 100, status: "good", message: "Good phosphorus levels" };
  } else if (data.phosphorus >= 8 && data.phosphorus <= 55) {
    scores.phosphorus = { score: 55, status: "moderate", message: data.phosphorus < 15 ? "Low phosphorus" : "Slightly high phosphorus" };
  } else {
    scores.phosphorus = { score: 15, status: "poor", message: data.phosphorus < 8 ? "Phosphorus deficient" : "Phosphorus excess" };
  }

  // Potassium (ideal: 15-35 kg/ha)
  if (data.potassium >= 15 && data.potassium <= 35) {
    scores.potassium = { score: 100, status: "good", message: "Good potassium levels" };
  } else if (data.potassium >= 8 && data.potassium <= 50) {
    scores.potassium = { score: 55, status: "moderate", message: data.potassium < 15 ? "Low potassium" : "Slightly high potassium" };
  } else {
    scores.potassium = { score: 15, status: "poor", message: data.potassium < 8 ? "Potassium deficient" : "Potassium excess" };
  }

  const avgScore = Math.round(Object.values(scores).reduce((a, b) => a + b.score, 0) / 5);
  const overallStatus: "good" | "moderate" | "poor" = avgScore >= 75 ? "good" : avgScore >= 45 ? "moderate" : "poor";

  const climate = data.climate;
  const temp = climate?.temperature ?? 25;
  const rain = climate?.rainfall ?? 800;
  const humidity = climate?.humidity ?? 60;
  const season = climate?.season ?? "kharif";

  // Crop recommendations — now climate-aware
  const crops: string[] = [];

  // Rice: warm, wet, kharif
  if (data.ph >= 5.5 && data.ph <= 7.0 && data.moisture >= 30 && temp >= 20 && rain >= 600 && (season === "kharif" || !climate)) {
    crops.push("Rice 🌾");
  }
  // Wheat: cool, moderate rain, rabi
  if (data.ph >= 6.0 && data.ph <= 7.5 && data.nitrogen >= 20 && temp <= 30 && (season === "rabi" || !climate)) {
    crops.push("Wheat 🌿");
  }
  // Maize: warm, moderate
  if (data.ph >= 5.8 && data.ph <= 7.0 && temp >= 18 && temp <= 35) {
    crops.push("Maize 🌽");
  }
  // Cotton: hot, dry, kharif
  if (data.ph >= 6.0 && data.ph <= 8.0 && data.moisture <= 50 && temp >= 25 && (season === "kharif" || !climate)) {
    crops.push("Cotton 🏵️");
  }
  // Sugarcane: tropical, wet
  if (data.ph >= 6.0 && data.ph <= 7.0 && data.potassium >= 15 && temp >= 20 && rain >= 700) {
    crops.push("Sugarcane 🎋");
  }
  // Potato: cool, moderate moisture, rabi
  if (data.ph >= 5.5 && data.ph <= 6.5 && data.moisture >= 20 && temp >= 10 && temp <= 25 && (season === "rabi" || !climate)) {
    crops.push("Potato 🥔");
  }
  // Soybean: warm, moderate rain, kharif
  if (data.ph >= 6.5 && data.ph <= 7.5 && temp >= 20 && temp <= 35 && (season === "kharif" || !climate)) {
    crops.push("Soybean 🫘");
  }
  // Tomato: warm, moderate humidity
  if (data.ph >= 6.0 && data.ph <= 7.0 && data.nitrogen >= 15 && temp >= 18 && temp <= 32) {
    crops.push("Tomato 🍅");
  }
  // Sunflower: hot, dry
  if (temp >= 25 && humidity <= 65 && rain <= 900 && data.ph >= 6.0) {
    crops.push("Sunflower 🌻");
  }
  // Groundnut: warm, sandy, kharif
  if (temp >= 22 && data.moisture <= 55 && data.ph >= 5.5 && data.ph <= 7.0 && (season === "kharif" || !climate)) {
    crops.push("Groundnut 🥜");
  }
  // Mustard: cool, rabi
  if (temp >= 10 && temp <= 25 && (season === "rabi" || !climate) && data.ph >= 6.0 && data.ph <= 7.5) {
    crops.push("Mustard 🌼");
  }
  // Watermelon: hot, zaid
  if (temp >= 28 && (season === "zaid" || !climate) && data.moisture <= 50) {
    crops.push("Watermelon 🍉");
  }
  // Cucumber: warm, zaid
  if (temp >= 22 && temp <= 35 && humidity >= 40 && (season === "zaid" || !climate)) {
    crops.push("Cucumber 🥒");
  }

  if (crops.length === 0) crops.push("Millet (drought-resistant) 🌿", "Sorghum 🌾");

  // Fertilizer recommendations
  const fertilizers: { name: string; type: "organic" | "chemical"; reason: string }[] = [];
  if (data.nitrogen < 20) {
    fertilizers.push({ name: "Vermicompost", type: "organic", reason: "Boosts nitrogen naturally" });
    fertilizers.push({ name: "Urea (46-0-0)", type: "chemical", reason: "Quick nitrogen supplement" });
  }
  if (data.phosphorus < 15) {
    fertilizers.push({ name: "Bone Meal", type: "organic", reason: "Rich in phosphorus" });
    fertilizers.push({ name: "DAP (18-46-0)", type: "chemical", reason: "Phosphorus boost" });
  }
  if (data.potassium < 15) {
    fertilizers.push({ name: "Wood Ash", type: "organic", reason: "Natural potassium source" });
    fertilizers.push({ name: "MOP (0-0-60)", type: "chemical", reason: "Potassium supplement" });
  }
  if (data.ph < 6.0) fertilizers.push({ name: "Agricultural Lime", type: "chemical", reason: "Raises soil pH" });
  if (data.ph > 7.5) fertilizers.push({ name: "Elemental Sulfur", type: "chemical", reason: "Lowers soil pH" });
  if (fertilizers.length === 0) fertilizers.push({ name: "Compost", type: "organic", reason: "Maintains overall soil health" });

  // Sustainable tips — climate-aware
  const tips: string[] = [
    "🔄 Practice crop rotation to prevent nutrient depletion and break pest cycles",
    "🌿 Use cover crops like clover or legumes to fix nitrogen naturally",
    "♻️ Apply organic compost to improve soil structure and microbial activity",
  ];
  if (data.moisture < 20) tips.push("💧 Use drip irrigation and mulching to conserve water");
  if (data.moisture > 60) tips.push("🏗️ Install drainage systems or raised beds to prevent waterlogging");
  if (climate) {
    if (temp >= 35) tips.push("🌡️ Use shade nets or mulch to reduce heat stress on crops");
    if (temp <= 10) tips.push("❄️ Use row covers or greenhouses to protect crops from frost");
    if (rain < 400) tips.push("🏜️ Consider rainwater harvesting and drought-resistant varieties");
    if (rain > 1200) tips.push("🌊 Build contour bunds and check dams to manage excess rainfall");
    if (humidity > 80) tips.push("🍄 Watch for fungal diseases — improve air circulation between rows");
  }
  tips.push("🐛 Introduce beneficial insects like ladybugs for natural pest control");
  tips.push("🌱 Minimize tillage to preserve soil structure and earthworm populations");

  // Climate note
  let climateNote: string | undefined;
  if (climate) {
    const seasonNames = { kharif: "Kharif (Monsoon)", rabi: "Rabi (Winter)", zaid: "Zaid (Summer)" };
    climateNote = `Analysis adjusted for ${seasonNames[season]} season • ${temp}°C avg temp • ${rain}mm annual rainfall • ${humidity}% humidity`;
  }

  return {
    status: overallStatus,
    score: avgScore,
    details: {
      ph: { value: data.ph, ...scores.ph },
      moisture: { value: data.moisture, ...scores.moisture },
      nitrogen: { value: data.nitrogen, ...scores.nitrogen },
      phosphorus: { value: data.phosphorus, ...scores.phosphorus },
      potassium: { value: data.potassium, ...scores.potassium },
    },
    crops,
    fertilizers,
    tips,
    climateNote,
  };
}
