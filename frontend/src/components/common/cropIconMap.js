/**
 * Agrinexa — Centralized Crop Normalization & Icon Mapping
 * ========================================================
 * Maps any crop name (English, Hindi, Marathi, regional, abbreviated,
 * or punctuation-variant) to a stable canonical crop key.
 */

// Normalizes input strings by stripping accents, symbols, punctuation & extra spaces
export function normalizeCropName(name) {
  if (!name || typeof name !== "string") return "default";
  
  const raw = name.trim().toLowerCase();

  // 1. Direct aliases & multi-lingual dictionary
  const ALIASES = {
    // Cereals
    "wheat": "wheat", "gehun": "wheat", "gahu": "wheat", "गेहूं": "wheat", "गहू": "wheat",
    "rice": "rice", "paddy": "rice", "dhan": "rice", "bhaat": "rice", "चावल": "rice", "धान": "rice", "भात": "rice", "तांदूळ": "rice", "भात (तांदूळ)": "rice", "चावल (धान)": "rice",
    "maize": "maize", "corn": "maize", "makka": "maize", "maka": "maize", "मका": "maize", "मक्का": "maize",
    "jowar": "jowar", "sorghum": "jowar", "jowari": "jowar", "ज्वारी": "jowar", "ज्वार": "jowar",
    "bajra": "bajra", "pearl_millet": "bajra", "pearl millet": "bajra", "bajri": "bajra", "बाजरी": "bajra", "बाजरा": "bajra",
    "ragi": "ragi", "finger_millet": "ragi", "finger millet": "ragi", "nachni": "ragi", "नाचणी": "ragi", "रागी": "ragi",
    "barley": "barley", "jau": "barley", "जव": "barley", "जौ": "barley",
    "small_millets": "small_millets", "small millets": "small_millets", "millet": "small_millets", "millets": "small_millets", "कुटकी": "small_millets", "कोदो": "small_millets",

    // Pulses
    "gram": "gram", "chana": "gram", "bengal_gram": "gram", "bengal gram": "gram", "harbhara": "gram", "chickpea": "gram", "हरभरा": "gram", "चना": "gram", "हरभरा (चना)": "gram", "gram / chana": "gram",
    "tur": "arhar_tur", "arhar": "arhar_tur", "arhar_tur": "arhar_tur", "arhar/tur": "arhar_tur", "pigeon_pea": "arhar_tur", "pigeonpea": "arhar_tur", "red_gram": "arhar_tur", "तूर": "arhar_tur", "अरहर": "arhar_tur", "अरहर (तूर)": "arhar_tur", "tur / arhar": "arhar_tur",
    "moong": "moong", "moong_green_gram": "moong", "moong(green gram)": "moong", "green_gram": "moong", "mung": "moong", "मूग": "moong", "मूंग": "moong",
    "urad": "urad", "black_gram": "urad", "udid": "urad", "mash": "urad", "उडीद": "urad", "उड़द": "urad",
    "masoor": "masoor", "lentil": "masoor", "red_lentil": "masoor", "मसूर": "masoor",
    "cowpea": "cowpea", "cowpea_lobia": "cowpea", "cowpea(lobia)": "cowpea", "lobia": "cowpea", "chavli": "cowpea", "चवळी": "cowpea", "लोबिया": "cowpea",
    "horse_gram": "horse_gram", "horse-gram": "horse_gram", "kulthi": "horse_gram", "hulgam": "horse_gram", "कुळीथ": "horse_gram", "हुलगं": "horse_gram", "कुलथी": "horse_gram",
    "moth": "moth", "moth_bean": "moth", "matki": "moth", "मटकी": "moth",
    "khesari": "khesari", "grass_pea": "khesari", "lathyrus": "khesari", "खेसरी": "khesari", "लाखोडी": "khesari",
    "peas_beans": "peas_beans", "peas & beans (pulses)": "peas_beans", "peas_beans_pulses": "peas_beans", "peas": "peas_beans", "beans": "peas_beans", "matar": "peas_beans", "vatana": "peas_beans", "मटार": "peas_beans", "मटर": "peas_beans", "वाटाणा": "peas_beans",

    // Oilseeds
    "soybean": "soybean", "soyabean": "soybean", "soya": "soybean", "सोयाबीन": "soybean",
    "groundnut": "groundnut", "peanut": "groundnut", "bhuimug": "groundnut", "mungfali": "groundnut", "भुईमूग": "groundnut", "मूंगफली": "groundnut",
    "mustard": "mustard", "rapeseed_mustard": "mustard", "rapeseed &mustard": "mustard", "rapeseed & mustard": "mustard", "sarson": "mustard", "mohari": "mustard", "मोहरी": "mustard", "सरसों": "mustard", "राई": "mustard",
    "sunflower": "sunflower", "surajmukhi": "sunflower", "सूर्यफूल": "sunflower", "सूरजमुखी": "sunflower",
    "safflower": "safflower", "kardi": "safflower", "kusum": "safflower", "करडई": "safflower", "कुसुम": "safflower",
    "sesamum": "sesamum", "sesame": "sesamum", "til": "sesamum", "तीळ": "sesamum", "तिल": "sesamum",
    "linseed": "linseed", "flax": "linseed", "flaxseed": "linseed", "alsi": "linseed", "jawas": "linseed", "जवस": "linseed", "अलसी": "linseed",
    "castor_seed": "castor_seed", "castor": "castor_seed", "erand": "castor_seed", "arandi": "castor_seed", "एरंड": "castor_seed", "अरंडी": "castor_seed",
    "niger_seed": "niger_seed", "niger": "niger_seed", "ramtil": "niger_seed", "karale": "niger_seed", "कारळे": "niger_seed", "रामतिल": "niger_seed",

    // Commercial & Fiber
    "cotton": "cotton", "cotton_lint": "cotton", "cotton(lint)": "cotton", "kapas": "cotton", "kapus": "cotton", "कापूस": "cotton", "कपास": "cotton",
    "sugarcane": "sugarcane", "ganna": "sugarcane", "us": "sugarcane", "ऊस": "sugarcane", "गन्ना": "sugarcane",
    "jute": "jute", "pat": "jute", "pata": "jute", "ताग": "jute", "पटसन": "jute",
    "mesta": "mesta", "kenaf": "mesta", "मेस्टा": "mesta",
    "sannhamp": "sannhamp", "sunn_hemp": "sannhamp", "सनहँप": "sannhamp", "सन": "sannhamp",
    "tobacco": "tobacco", "tambaku": "tobacco", "तंबाखू": "tobacco", "तम्बाकू": "tobacco",

    // Vegetables & Tubers
    "onion": "onion", "kanda": "onion", "pyaz": "onion", "कांदा": "onion", "प्याज़": "onion", "प्याज": "onion",
    "potato": "potato", "aloo": "potato", "batata": "potato", "बटाटा": "potato", "आलू": "potato",
    "sweet_potato": "sweet_potato", "sweet potato": "sweet_potato", "shakarkand": "sweet_potato", "ratalu": "sweet_potato", "रताळे": "sweet_potato", "शकरकंद": "sweet_potato",
    "tapioca": "tapioca", "cassava": "tapioca", "कसावा": "tapioca", "टॅपिओका": "tapioca",

    // Spices & Condiments
    "turmeric": "turmeric", "haldi": "turmeric", "halad": "turmeric", "हळद": "turmeric", "हल्दी": "turmeric",
    "ginger": "ginger", "adrak": "ginger", "ale": "ginger", "आले": "ginger", "अदरक": "ginger",
    "dry_ginger": "dry_ginger", "dry ginger": "dry_ginger", "sunth": "dry_ginger", "सुंठ": "dry_ginger", "सोंठ": "dry_ginger",
    "garlic": "garlic", "lasun": "garlic", "lahsun": "garlic", "लसूण": "garlic", "लहसुन": "garlic",
    "coriander": "coriander", "dhaniya": "coriander", "kothimbir": "coriander", "कोथिंबीर": "coriander", "धनिया": "coriander",
    "dry_chillies": "dry_chillies", "dry chillies": "dry_chillies", "chilli": "dry_chillies", "chillies": "dry_chillies", "mirchi": "dry_chillies", "मिरची": "dry_chillies", "लाल मिर्च": "dry_chillies", "मिर्च": "dry_chillies",
    "black_pepper": "black_pepper", "black pepper": "black_pepper", "kali_mirch": "black_pepper", "miri": "black_pepper", "काळी मिरी": "black_pepper", "काली मिर्च": "black_pepper",

    // Plantation & Tree Crops
    "coconut": "coconut", "nariyal": "coconut", "naral": "coconut", "नारळ": "coconut", "नारियल": "coconut",
    "arecanut": "arecanut", "areca_nut": "arecanut", "areca nut": "arecanut", "betel_nut": "arecanut", "supari": "arecanut", "सुपारी": "arecanut",
    "cashewnut": "cashewnut", "cashew": "cashewnut", "cashew_nut": "cashewnut", "kaju": "cashewnut", "काजू": "cashewnut",
    "banana": "banana", "kela": "banana", "keli": "banana", "केळी": "banana", "केला": "banana",
    "guar_seed": "guar_seed", "guar": "guar_seed", "gavar": "guar_seed", "गवार": "guar_seed", "ग्वार": "guar_seed"
  };

  if (ALIASES[raw]) {
    return ALIASES[raw];
  }

  // 2. Normalized token matching
  const cleaned = raw
    .replace(/[()\/&,\-_+]/g, " ")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, "_");

  if (ALIASES[cleaned]) {
    return ALIASES[cleaned];
  }

  // 3. Substring matching for compound labels
  for (const [key, canonical] of Object.entries(ALIASES)) {
    if (cleaned.includes(key) || raw.includes(key)) {
      return canonical;
    }
  }

  return "default";
}

