/**
 * Agrinexa — Centralized Agricultural & Environmental Localization Engine
 * Provides verified regional terminology across English (en), Hindi (hi), and Marathi (mr)
 * for crop names, seasons, weather conditions, priority tags, and agronomic advisories.
 */

// ============================================================================
// 1. CROP NAME TERMINOLOGY DICTIONARY
// ============================================================================
export const CROP_NAME_TRANSLATIONS = {
  // Major Field & Food Crops
  "Wheat": { hi: "गेहूं", mr: "गहू" },
  "Rice": { hi: "धान / चावल", mr: "भात / धान" },
  "Paddy": { hi: "धान", mr: "भात" },
  "Maize": { hi: "मक्का", mr: "मका" },
  "Jowar": { hi: "ज्वार", mr: "ज्वारी" },
  "Bajra": { hi: "बाजरा", mr: "बाजरी" },
  "Ragi": { hi: "रागी / मडुआ", mr: "नाचणी" },
  "Barley": { hi: "जौ", mr: "जव" },

  // Commercial & Fiber Crops
  "Cotton": { hi: "कपास", mr: "कापूस" },
  "Cotton (lint)": { hi: "कपास (रूई)", mr: "कापूस" },
  "Cotton(lint)": { hi: "कपास (रूई)", mr: "कापूस" },
  "Sugarcane": { hi: "गन्ना", mr: "ऊस" },
  "Jute": { hi: "पटसन / जूट", mr: "ताग" },
  "Tobacco": { hi: "तंबाकू", mr: "तंबाखू" },

  // Oilseeds
  "Soybean": { hi: "सोयाबीन", mr: "सोयाबीन" },
  "Soyabean": { hi: "सोयाबीन", mr: "सोयाबीन" },
  "Groundnut": { hi: "मूंगफली", mr: "भुईमूग" },
  "Sunflower": { hi: "सूरजमुखी", mr: "सूर्यफूल" },
  "Safflower": { hi: "कुसुम", mr: "करडई" },
  "Sesamum": { hi: "तिल", mr: "तीळ" },
  "Mustard": { hi: "सरसों", mr: "मोहरी" },
  "Rapeseed &Mustard": { hi: "सरसों / राई", mr: "मोहरी" },
  "Castor seed": { hi: "अरंडी", mr: "एरंडी" },
  "Linseed": { hi: "अलसी", mr: "जवस" },
  "Niger seed": { hi: "रामतिल", mr: "कारळे" },

  // Pulses & Legumes
  "Gram": { hi: "चना", mr: "हरभरा" },
  "Chickpea": { hi: "चना", mr: "हरभरा" },
  "Tur": { hi: "अरहर / तुअर", mr: "तूर" },
  "Arhar/Tur": { hi: "अरहर / तुअर", mr: "तूर" },
  "Moong": { hi: "मूंग", mr: "मूग" },
  "Moong(Green Gram)": { hi: "मूंग", mr: "मूग" },
  "Green Gram": { hi: "मूंग", mr: "मूग" },
  "Urad": { hi: "उड़द", mr: "उडीद" },
  "Blackgram": { hi: "उड़द", mr: "उडीद" },
  "Cowpea(Lobia)": { hi: "लोबिया / चौलाई", mr: "चवळी" },
  "Lentil": { hi: "मसूर", mr: "मसूर" },
  "Masoor": { hi: "मसूर", mr: "मसूर" },
  "Horse-gram": { hi: "कुलथी", mr: "कुळीथ" },

  // Vegetables & Horticulture
  "Onion": { hi: "प्याज", mr: "कांदा" },
  "Turmeric": { hi: "हल्दी", mr: "हळद" },
  "Ginger": { hi: "अदरक", mr: "आले" },
  "Dry ginger": { hi: "सोंठ", mr: "सुंठ" },
  "Garlic": { hi: "लहसुन", mr: "लसूण" },
  "Potato": { hi: "आलू", mr: "बटाटा" },
  "Tomato": { hi: "टमाटर", mr: "टोमॅटो" },
  "Brinjal": { hi: "बैंगन", mr: "वांगी" },
  "Chilli": { hi: "मिर्च", mr: "मिरची" },
  "Dry chillies": { hi: "सूखी मिर्च", mr: "सुकलेली मिरची" },
  "Coriander": { hi: "धनिया", mr: "कोथिंबीर" },
  "Sweet potato": { hi: "शकरकंद", mr: "रताळे" },
  "Cabbage": { hi: "पत्ता गोभी", mr: "कोबी" },
  "Cauliflower": { hi: "फूलगोभी", mr: "फ्लॉवर" },
  "Bhindi": { hi: "भिंडी", mr: "भेंडी" },
  "Bitter Gourd": { hi: "करेला", mr: "कारले" },
  "Bottle Gourd": { hi: "लौकी", mr: "दुधी भोपळा" },

  // Fruits
  "Banana": { hi: "केला", mr: "केळी" },
  "Pomegranate": { hi: "अनार", mr: "डाळिंब" },
  "Pome Granet": { hi: "अनार", mr: "डाळिंब" },
  "Mango": { hi: "आम", mr: "आंबा" },
  "Grapes": { hi: "अंगूर", mr: "द्राक्षे" },
  "Orange": { hi: "संतरा", mr: "संत्रे" },
  "Papaya": { hi: "पपीता", mr: "पपई" },
  "Lemon": { hi: "नींबू", mr: "लिंबू" },
  "Water Melon": { hi: "तरबूज", mr: "कलिंगड" },
  "Guar seed": { hi: "ग्वार", mr: "ग्वार" }
};

export function getCropDisplayName(cropName, language = "en") {
  if (!cropName) return "";
  if (language === "en") return cropName;
  const langKey = language === "mr" ? "mr" : "hi";
  const trimmed = cropName.trim();

  // 1. Direct exact match
  if (CROP_NAME_TRANSLATIONS[trimmed] && CROP_NAME_TRANSLATIONS[trimmed][langKey]) {
    return CROP_NAME_TRANSLATIONS[trimmed][langKey];
  }

  // 2. Case-insensitive lookup
  const lower = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(CROP_NAME_TRANSLATIONS)) {
    if (key.toLowerCase() === lower && val[langKey]) {
      return val[langKey];
    }
  }

  // 3. Substring inclusion lookup (e.g. "Cotton (lint)" matching "cotton")
  for (const [key, val] of Object.entries(CROP_NAME_TRANSLATIONS)) {
    if ((lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) && val[langKey]) {
      return val[langKey];
    }
  }

  return cropName;
}

// ============================================================================
// 2. SEASONS
// ============================================================================
export const SEASON_TRANSLATIONS = {
  "kharif": { hi: "खरीफ", mr: "खरीप" },
  "rabi": { hi: "रबी", mr: "रब्बी" },
  "summer": { hi: "जायद / गर्मी", mr: "उन्हाळी" },
  "whole year": { hi: "संपूर्ण वर्ष", mr: "संपूर्ण वर्ष / बारमाही" },
  "not sure": { hi: "अभी निश्चित नहीं", mr: "अद्याप निश्चित नाही" }
};

export function getSeasonDisplayName(season, language = "en") {
  if (!season || language === "en") return season || "Kharif";
  const s = season.toLowerCase().trim();
  const isMr = language === "mr";

  if (s.includes("kharif")) return isMr ? "खरीप" : "खरीफ";
  if (s.includes("rabi")) return isMr ? "रब्बी" : "रबी";
  if (s.includes("summer")) return isMr ? "उन्हाळी" : "जायद / गर्मी";
  if (s.includes("whole") || s.includes("year")) return isMr ? "संपूर्ण वर्ष" : "संपूर्ण वर्ष";
  if (s.includes("sure")) return isMr ? "अद्याप निश्चित नाही" : "अभी निश्चित नहीं";

  return season;
}

// ============================================================================
// 3. WEATHER CONDITIONS
// ============================================================================
export const WEATHER_CONDITION_TRANSLATIONS = {
  "clear sky": { hi: "साफ़ आसमान", mr: "निरभ्र आकाश" },
  "few clouds": { hi: "हल्के बादल", mr: "काही प्रमाणात ढगाळ" },
  "scattered clouds": { hi: "आंशिक बादल", mr: "काही ठिकाणी ढग" },
  "broken clouds": { hi: "घने बादल", mr: "ढगाळ वातावरण" },
  "overcast clouds": { hi: "घने बादल छाए रहेंगे", mr: "दाट ढगाळ वातावरण" },
  "overcast": { hi: "बादल छाए रहेंगे", mr: "दाट ढगाळ वातावरण" },
  "light rain": { hi: "हल्की बारिश", mr: "हलका पाऊस" },
  "moderate rain": { hi: "मध्यम बारिश", mr: "मध्यम पाऊस" },
  "heavy intensity rain": { hi: "भारी बारिश", mr: "मुसळधार पाऊस" },
  "very heavy rain": { hi: "अत्यधिक भारी बारिश", mr: "अति मुसळधार पाऊस" },
  "extreme rain": { hi: "मूसलाधार बारिश", mr: "अत्यंत मुसळधार पाऊस" },
  "freezing rain": { hi: "ओले व ठंडी बारिश", mr: "गारांचा पाऊस" },
  "light intensity shower rain": { hi: "हल्की फुहार", mr: "पावसाची हलकी सर" },
  "shower rain": { hi: "तेज फुहार", mr: "पावसाची सर" },
  "heavy intensity shower rain": { hi: "तेज मूसलाधार फुहार", mr: "पावसाची जोरदार सर" },
  "ragged shower rain": { hi: "अनियमित बारिश", mr: "विखुरलेला पाऊस" },
  "thunderstorm": { hi: "गरज के साथ बारिश", mr: "वादळी पाऊस" },
  "thunderstorm with light rain": { hi: "गरज के साथ हल्की बारिश", mr: "विजांसह हलका पाऊस" },
  "thunderstorm with rain": { hi: "तूफ़ानी बारिश", mr: "विजांसह वादळी पाऊस" },
  "thunderstorm with heavy rain": { hi: "भारी तूफ़ानी बारिश", mr: "विजांसह मुसळधार वादळी पाऊस" },
  "drizzle": { hi: "बूंदाबांदी", mr: "रिमझिम पाऊस" },
  "mist": { hi: "धुंध", mr: "धुके" },
  "haze": { hi: "धुंध / कुहासा", mr: "धुरकट वातावरण" },
  "fog": { hi: "कोहरा", mr: "दाट धुके" },
  "smoke": { hi: "धुआं", mr: "धूर" },
  "dust": { hi: "धूल", mr: "धुळीचे वातावरण" },
  "sand": { hi: "रेत", mr: "वाळूचे वादळ" },
  "clear": { hi: "साफ़ मौसम", mr: "स्वच्छ हवामान" },
  "sunny": { hi: "धूप", mr: "सूर्यप्रकाश / ऊन" },
  "rain": { hi: "बारिश", mr: "पाऊस" },
  "clouds": { hi: "बादल", mr: "ढगाळ" }
};

export function getWeatherConditionName(condition, language = "en") {
  if (!condition || language === "en") return condition || "Clear Sky";
  const c = condition.toLowerCase().trim();
  const langKey = language === "mr" ? "mr" : "hi";

  if (WEATHER_CONDITION_TRANSLATIONS[c] && WEATHER_CONDITION_TRANSLATIONS[c][langKey]) {
    return WEATHER_CONDITION_TRANSLATIONS[c][langKey];
  }
  for (const [key, val] of Object.entries(WEATHER_CONDITION_TRANSLATIONS)) {
    if (c.includes(key) && val[langKey]) {
      return val[langKey];
    }
  }
  return condition;
}

// ============================================================================
// 4. STATUS TAGS & PRIORITY BADGES
// ============================================================================
export const STATUS_TAG_TRANSLATIONS = {
  "high priority": { hi: "उच्च प्राथमिकता", mr: "उच्च प्राधान्य" },
  "medium priority": { hi: "मध्यम प्राथमिकता", mr: "मध्यम प्राधान्य" },
  "low priority": { hi: "कम प्राथमिकता", mr: "कमी प्राधान्य" },
  "standard": { hi: "सामान्य", mr: "सामान्य" },
  "normal": { hi: "सामान्य", mr: "सामान्य" },
  "high": { hi: "उच्च", mr: "उच्च" },
  "medium": { hi: "मध्यम", mr: "मध्यम" },
  "moderate": { hi: "मध्यम", mr: "मध्यम" },
  "low": { hi: "कमी", mr: "कमी" },
  "high risk": { hi: "उच्च जोखिम", mr: "उच्च धोका" },
  "medium risk": { hi: "मध्यम जोखिम", mr: "मध्यम धोका" },
  "moderate risk": { hi: "मध्यम जोखिम", mr: "मध्यम धोका" },
  "low risk": { hi: "कम जोखिम", mr: "कमी धोका" },
  "urgent": { hi: "अत्यावश्यक", mr: "तातडीचे" },
  "advisory": { hi: "सलाह", mr: "सल्ला" },
  "active": { hi: "सक्रिय", mr: "सक्रिय" },
  "active stage": { hi: "सक्रिय अवस्था", mr: "सक्रिय अवस्था" },
  "active crop": { hi: "सक्रिय फसल", mr: "सक्रिय पीक" },
  "recommended crop": { hi: "अनुशंसित फसल", mr: "शिफारस केलेले पीक" },
  "weather live": { hi: "मौसम लाइव", mr: "थेट हवामान" },
  "caution": { hi: "सावधानी", mr: "खबरदारी" },
  "wet": { hi: "नम", mr: "दमट" },
  "favorable": { hi: "अनुकूल", mr: "अनुकूल" },
  "compatible": { hi: "अनुकूल", mr: "अनुकूल" },
  "optimal": { hi: "उत्तम", mr: "उत्कृष्ट" },
  "completed": { hi: "पूर्ण", mr: "पूर्ण" },
  "pending": { hi: "लंबित", mr: "प्रलंबित" },
  "due": { hi: "अपेक्षित", mr: "अपेक्षित" },
  "ai forecast": { hi: "एआई पूर्वानुमान", mr: "एआय अंदाज" },
  "unavailable": { hi: "अनुपलब्ध", mr: "उपलब्ध नाही" },
  "unknown": { hi: "अज्ञात", mr: "माहिती नाही" },
  "good": { hi: "अच्छा", mr: "चांगले" },
  "balanced": { hi: "संतुलित", mr: "संतुलित" },
  "nutrient deficit": { hi: "पोषक तत्वों की कमी", mr: "पोषण कमतरता" },
  "nitrogen deficit": { hi: "नाइट्रोजन की कमी", mr: "नत्र कमतरता" },
  "phosphorus deficit": { hi: "फास्फोरस की कमी", mr: "स्फुरद कमतरता" },
  "potassium deficit": { hi: "पोटेशियम की कमी", mr: "पालाश कमतरता" }
};

export function getStatusTagDisplayName(tag, language = "en") {
  if (!tag || language === "en") return tag || "";
  const tLower = tag.toLowerCase().trim();
  const langKey = language === "mr" ? "mr" : "hi";

  if (STATUS_TAG_TRANSLATIONS[tLower] && STATUS_TAG_TRANSLATIONS[tLower][langKey]) {
    return STATUS_TAG_TRANSLATIONS[tLower][langKey];
  }
  // Try weather condition lookup
  const weatherCond = getWeatherConditionName(tag, language);
  if (weatherCond !== tag) return weatherCond;

  return tag;
}

// ============================================================================
// 5. BACKEND ADVISORY PHRASE LOCALIZATION
// ============================================================================
export const ADVISORY_TRANSLATIONS = {
  // Irrigation advisories
  "high irrigation priority. check soil moisture and irrigate if the soil is dry.": {
    hi: "उच्च सिंचाई प्राथमिकता। मिट्टी की नमी जांचें और यदि मिट्टी सूखी हो तो सिंचाई करें।",
    mr: "सिंचनाला उच्च प्राधान्य. मातीतील ओलावा तपासा आणि जमीन कोरडी असल्यास पाणी द्या."
  },
  "moderate irrigation requirement. check soil moisture and irrigate if needed.": {
    hi: "मध्यम सिंचाई की आवश्यकता। मिट्टी की नमी जांचें और आवश्यकता पड़ने पर सिंचाई करें।",
    mr: "मध्यम सिंचनाची गरज. मातीतील ओलावा तपासा आणि आवश्यकतेनुसार पाणी द्या."
  },
  "recent rainfall is sufficient. monitor soil moisture before irrigation.": {
    hi: "हाल की बारिश पर्याप्त है। सिंचाई से पहले मिट्टी की नमी पर नजर रखें।",
    mr: "नुकताच झालेला पाऊस पुरेसा आहे. पाणी देण्यापूर्वी मातीतील ओलावा तपासा."
  },
  "some rainfall has occurred. check soil moisture before irrigating.": {
    hi: "कुछ बारिश हुई है। सिंचाई से पहले मिट्टी की नमी जांचें।",
    mr: "काही प्रमाणात पाऊस झाला आहे. पाणी देण्यापूर्वी मातीतील ओलावा तपासा."
  },
  "low immediate irrigation priority. continue monitoring soil moisture.": {
    hi: "तात्कालिक सिंचाई की आवश्यकता कम है। मिट्टी की नमी पर नजर बनाए रखें।",
    mr: "सध्या लगेच पाणी देण्याची गरज नाही. मातीतील ओलावा तपासत रहा."
  },
  "check soil moisture before next irrigation.": {
    hi: "अगली सिंचाई से पहले मिट्टी की नमी की जांच करें।",
    mr: "पुढील पाणी देण्यापूर्वी मातीतील ओलावा तपासा."
  },

  // Pest & disease advisories
  "low pest and disease risk. continue regular crop monitoring.": {
    hi: "कीट एवं रोग का कम जोखिम। नियमित रूप से फसल की निगरानी जारी रखें।",
    mr: "कीड व रोगाचा धोका कमी आहे. पिकाची नियमित पाहणी सुरू ठेवा."
  },
  "moderate pest and disease risk. inspect leaves, stems and crop growth regularly.": {
    hi: "मध्यम कीट एवं रोग जोखिम। पत्तियों, तनों और फसल वृद्धि की नियमित जांच करें।",
    mr: "कीड व रोगाचा मध्यम धोका. पाने, खोड आणि पिकाची वाढ नियमित तपासा."
  },
  "high pest and disease risk. monitor the crop closely for visible symptoms and follow integrated pest management practices.": {
    hi: "उच्च कीट एवं रोग जोखिम। फसल में लक्षणों पर करीबी नजर रखें और एकीकृत कीट प्रबंधन अपनाएं।",
    mr: "कीड व रोगाचा उच्च धोका. पिकावर बारीक लक्ष ठेवा आणि एकात्मिक कीड व्यवस्थापन पद्धती अवलंबा."
  }
};

export function getLocalizedAdvisory(message, language = "en") {
  if (!message || language === "en") return message || "";
  const langKey = language === "mr" ? "mr" : "hi";
  const cleaned = message.trim().toLowerCase();

  // 1. Direct exact match
  if (ADVISORY_TRANSLATIONS[cleaned] && ADVISORY_TRANSLATIONS[cleaned][langKey]) {
    return ADVISORY_TRANSLATIONS[cleaned][langKey];
  }

  // 1b. Partial substring matches for common irrigation, pest & fertilizer patterns
  if (cleaned.includes("no major n/p/k deficiency") || cleaned.includes("no major deficiency")) {
    return language === "mr"
      ? "N/P/K ची कोणतीही मोठी कमतरता आढळली नाही."
      : "N/P/K की कोई बड़ी कमी नहीं पाई गई।";
  }
  if (cleaned.includes("high irrigation priority")) {
    return language === "mr"
      ? "सिंचनाला उच्च प्राधान्य. मातीतील ओलावा तपासा आणि पिकाच्या वाढीच्या टप्प्यानुसार पाणी द्या."
      : "उच्च सिंचाई प्राथमिकता। मिट्टी की नमी जांचें और फसल के महत्वपूर्ण चरण में पर्याप्त पानी दें।";
  }
  if (cleaned.includes("moderate irrigation") || cleaned.includes("medium irrigation")) {
    return language === "mr"
      ? "मध्यम सिंचनाची गरज. मातीतील ओलावा तपासा आणि आवश्यकतेनुसार पाणी द्या."
      : "मध्यम सिंचाई की आवश्यकता। मिट्टी की नमी जांचें और आवश्यकता पड़ने पर सिंचाई करें।";
  }
  if (cleaned.includes("recent rainfall is sufficient")) {
    return language === "mr"
      ? "नुकताच झालेला पाऊस पुरेसा आहे. पाणी देण्यापूर्वी मातीतील ओलावा तपासा."
      : "हाल की बारिश पर्याप्त है। सिंचाई से पहले मिट्टी की नमी पर नजर रखें।";
  }
  if (cleaned.includes("some rainfall has occurred")) {
    return language === "mr"
      ? "काही प्रमाणात पाऊस झाला आहे. पाणी देण्यापूर्वी मातीतील ओलावा तपासा."
      : "कुछ बारिश हुई है। सिंचाई से पहले मिट्टी की नमी जांचें।";
  }
  if (cleaned.includes("low immediate irrigation priority")) {
    return language === "mr"
      ? "सध्या लगेच पाणी देण्याची गरज नाही. मातीतील ओलावा तपासत रहा."
      : "तात्कालिक सिंचाई की आवश्यकता कम है। मिट्टी की नमी पर नजर बनाए रखें।";
  }
  if (cleaned.includes("low pest and disease risk") || cleaned.includes("pest risk is currently low")) {
    return language === "mr"
      ? "कीड व रोगाचा धोका कमी आहे. पिकाची नियमित पाहणी सुरू ठेवा."
      : "कीट एवं रोग का कम जोखिम। नियमित रूप से फसल की निगरानी जारी रखें।";
  }
  if (cleaned.includes("moderate pest and disease risk") || cleaned.includes("pest risk is currently medium")) {
    return language === "mr"
      ? "कीड व रोगाचा मध्यम धोका. पाने, खोड आणि पिकाची वाढ नियमित तपासा."
      : "मध्यम कीट एवं रोग जोखिम। पत्तियों, तनों और फसल वृद्धि की नियमित जांच करें।";
  }
  if (cleaned.includes("high pest and disease risk") || cleaned.includes("pest risk is currently high")) {
    return language === "mr"
      ? "कीड व रोगाचा उच्च धोका. पिकावर बारीक लक्ष ठेवा आणि एकात्मिक कीड व्यवस्थापन पद्धती अवलंबा."
      : "उच्च कीट एवं रोग जोखिम। फसल में लक्षणों पर करीबी नजर रखें और एकीकृत कीट प्रबंधन अपनाएं।";
  }

  // 2. Dynamic Weather Conditions Favorable Pattern
  // Matches: "Weather conditions favorable (32.48°C, Humidity 19%)."
  const weatherMatch = message.match(/Weather conditions favorable\s*\(([^)]+)\)/i);
  if (weatherMatch) {
    const details = weatherMatch[1]
      .replace(/humidity/i, language === "mr" ? "आर्द्रता" : "नमी")
      .replace(/temp/i, language === "mr" ? "तापमान" : "तापमान");
    return language === "mr"
      ? `हवामान शेतीस अनुकूल आहे (${details}).`
      : `मौसम अनुकूल है (${details})।`;
  }

  // Dynamic Rainfall Pattern
  const rainMatch = message.match(/Significant rainfall recorded\s*\(([^)]+)\)/i);
  if (rainMatch) {
    return language === "mr"
      ? `मुसळधार पाऊस (${rainMatch[1]}) नोंदवला गेला आहे. शेतातील पाण्याचा निचरा योग्य करा.`
      : `भारी बारिश (${rainMatch[1]}) दर्ज की गई है। जल निकासी की उचित व्यवस्था करें।`;
  }

  // Dynamic Heat Pattern
  const heatMatch = message.match(/High temperature recorded\s*\(([^)]+)\)/i);
  if (heatMatch) {
    return language === "mr"
      ? `उच्च तापमान (${heatMatch[1]}) नोंदवले गेले आहे. उष्णतेच्या ताणापासून पिकाचे रक्षण करा.`
      : `उच्च तापमान (${heatMatch[1]}) दर्ज किया गया है। गर्मी के तनाव से बचाव करें।`;
  }

  // Dynamic Pest risk pattern: "Pest risk is currently Low. Inspect crop leaves regularly."
  const pestMatch = message.match(/Pest risk is currently\s*(\w+)/i);
  if (pestMatch) {
    const r = pestMatch[1].toLowerCase();
    const rName = r === "high"
      ? (language === "mr" ? "उच्च" : "उच्च")
      : r === "medium" || r === "moderate"
      ? (language === "mr" ? "मध्यम" : "मध्यम")
      : (language === "mr" ? "कमी" : "कम");
    return language === "mr"
      ? `कीड व रोगाचा धोका सध्या ${rName} आहे. पिकाची नियमित पाहणी करा.`
      : `कीट व रोग का जोखिम वर्तमान में ${rName} है। फसल की नियमित निगरानी करें।`;
  }

  return message;
}

// ============================================================================
// 6. SOIL TYPE & COLOR LOCALIZATION
// ============================================================================
export const SOIL_TYPE_TRANSLATIONS = {
  "black": { hi: "काली मिट्टी", mr: "काळी माती" },
  "black soil": { hi: "काली मिट्टी", mr: "काळी माती" },
  "medium black": { hi: "मध्यम काली मिट्टी", mr: "मध्यम काळी माती" },
  "medium black soil": { hi: "मध्यम काली मिट्टी", mr: "मध्यम काळी माती" },
  "deep black": { hi: "गहरी काली मिट्टी", mr: "खोल काळी माती" },
  "red": { hi: "लाल मिट्टी", mr: "लाल माती" },
  "red soil": { hi: "लाल मिट्टी", mr: "लाल माती" },
  "laterite": { hi: "लैटेराइट मिट्टी", mr: "जांभी माती" },
  "laterite soil": { hi: "लैटेराइट मिट्टी", mr: "जांभी माती" },
  "alluvial": { hi: "जलोढ़ मिट्टी", mr: "गाळाची माती" },
  "alluvial soil": { hi: "जलोढ़ मिट्टी", mr: "गाळाची माती" },
  "clay": { hi: "चिकनी मिट्टी", mr: "चिकण माती" },
  "clay loam": { hi: "चिकनी दोमट मिट्टी", mr: "चिकण पोयटा माती" },
  "loamy": { hi: "दोमट मिट्टी", mr: "पोयटा माती" },
  "sandy": { hi: "रेतीली मिट्टी", mr: "वाळूमिश्रित माती" },
  "sandy loam": { hi: "बलुई दोमट मिट्टी", mr: "वालुकामय पोयटा माती" },
};

export function getSoilTypeDisplayName(soilType, language = "en") {
  if (!soilType) return "";
  if (language === "en") return soilType;
  const clean = soilType.trim().toLowerCase();
  if (SOIL_TYPE_TRANSLATIONS[clean]?.[language]) {
    return SOIL_TYPE_TRANSLATIONS[clean][language];
  }
  for (const [key, trans] of Object.entries(SOIL_TYPE_TRANSLATIONS)) {
    if (clean.includes(key) && trans[language]) {
      return trans[language];
    }
  }
  return soilType;
}
