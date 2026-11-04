/**
 * Crop image mapping and normalization for Agrinexa.
 * Covers all 49 crop categories returned by backend crop_recommendation.py.
 */

export const DEFAULT_CROP_IMAGE = "/images/crops/default_crop.jpg";

/**
 * Normalizes a crop string for fuzzy matching:
 * - lowercase
 * - replaces brackets, slashes, ampersands, hyphens with spaces
 * - removes non-alphanumeric chars
 * - collapses whitespace
 */
export function normalizeCropKey(name) {
  if (!name || typeof name !== "string") return "";
  return name
    .toLowerCase()
    .replace(/[()\/&,\-_+]/g, " ")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, "_");
}

/**
 * Explicit mapping of all 49 Agrinexa crops to their image filenames.
 */
export const CROP_IMAGE_MAP = {
  // 1. Arecanut
  "arecanut": "/images/crops/arecanut.jpg",
  "areca_nut": "/images/crops/arecanut.jpg",
  "betel_nut": "/images/crops/arecanut.jpg",

  // 2. Arhar/Tur
  "arhar_tur": "/images/crops/arhar_tur.jpg",
  "arhartur": "/images/crops/arhar_tur.jpg",
  "arhar": "/images/crops/arhar_tur.jpg",
  "tur": "/images/crops/arhar_tur.jpg",
  "pigeon_pea": "/images/crops/arhar_tur.jpg",

  // 3. Bajra
  "bajra": "/images/crops/bajra.jpg",
  "pearl_millet": "/images/crops/bajra.jpg",

  // 4. Banana
  "banana": "/images/crops/banana.jpg",

  // 5. Barley
  "barley": "/images/crops/barley.jpg",
  "jau": "/images/crops/barley.jpg",

  // 6. Black pepper
  "black_pepper": "/images/crops/black_pepper.jpg",
  "blackpepper": "/images/crops/black_pepper.jpg",
  "kali_mirch": "/images/crops/black_pepper.jpg",

  // 7. Cashewnut
  "cashewnut": "/images/crops/cashewnut.jpg",
  "cashew_nut": "/images/crops/cashewnut.jpg",
  "cashew": "/images/crops/cashewnut.jpg",
  "kaju": "/images/crops/cashewnut.jpg",

  // 8. Castor seed
  "castor_seed": "/images/crops/castor_seed.jpg",
  "castorseed": "/images/crops/castor_seed.jpg",
  "castor": "/images/crops/castor_seed.jpg",

  // 9. Coconut
  "coconut": "/images/crops/coconut.jpg",
  "nariyal": "/images/crops/coconut.jpg",

  // 10. Coriander
  "coriander": "/images/crops/coriander.jpg",
  "dhaniya": "/images/crops/coriander.jpg",

  // 11. Cotton(lint)
  "cotton_lint": "/images/crops/cotton_lint.jpg",
  "cottonlint": "/images/crops/cotton_lint.jpg",
  "cotton": "/images/crops/cotton_lint.jpg",
  "kapas": "/images/crops/cotton_lint.jpg",

  // 12. Cowpea(Lobia)
  "cowpea_lobia": "/images/crops/cowpea_lobia.jpg",
  "cowpealobia": "/images/crops/cowpea_lobia.jpg",
  "cowpea": "/images/crops/cowpea_lobia.jpg",
  "lobia": "/images/crops/cowpea_lobia.jpg",

  // 13. Dry chillies
  "dry_chillies": "/images/crops/dry_chillies.jpg",
  "dry_chilli": "/images/crops/dry_chillies.jpg",
  "dry_chili": "/images/crops/dry_chillies.jpg",
  "chillies": "/images/crops/dry_chillies.jpg",
  "chilli": "/images/crops/dry_chillies.jpg",

  // 14. Dry ginger
  "dry_ginger": "/images/crops/dry_ginger.jpg",
  "dryginger": "/images/crops/dry_ginger.jpg",
  "sonth": "/images/crops/dry_ginger.jpg",

  // 15. Garlic
  "garlic": "/images/crops/garlic.jpg",
  "lahsun": "/images/crops/garlic.jpg",

  // 16. Ginger
  "ginger": "/images/crops/ginger.jpg",
  "adrak": "/images/crops/ginger.jpg",

  // 17. Gram
  "gram": "/images/crops/gram.jpg",
  "chana": "/images/crops/gram.jpg",
  "bengal_gram": "/images/crops/gram.jpg",
  "chickpea": "/images/crops/gram.jpg",

  // 18. Groundnut
  "groundnut": "/images/crops/groundnut.jpg",
  "peanut": "/images/crops/groundnut.jpg",
  "mungfali": "/images/crops/groundnut.jpg",

  // 19. Guar seed
  "guar_seed": "/images/crops/guar_seed.jpg",
  "guarseed": "/images/crops/guar_seed.jpg",
  "guar": "/images/crops/guar_seed.jpg",
  "cluster_bean": "/images/crops/guar_seed.jpg",

  // 20. Horse-gram
  "horse_gram": "/images/crops/horse_gram.jpg",
  "horsegram": "/images/crops/horse_gram.jpg",
  "kulthi": "/images/crops/horse_gram.jpg",

  // 21. Jowar
  "jowar": "/images/crops/jowar.jpg",
  "sorghum": "/images/crops/jowar.jpg",

  // 22. Jute
  "jute": "/images/crops/jute.jpg",
  "pat": "/images/crops/jute.jpg",

  // 23. Khesari
  "khesari": "/images/crops/khesari.jpg",
  "grass_pea": "/images/crops/khesari.jpg",
  "lakhori": "/images/crops/khesari.jpg",

  // 24. Linseed
  "linseed": "/images/crops/linseed.jpg",
  "flax": "/images/crops/linseed.jpg",
  "flaxseed": "/images/crops/linseed.jpg",
  "alsi": "/images/crops/linseed.jpg",

  // 25. Maize
  "maize": "/images/crops/maize.jpg",
  "corn": "/images/crops/maize.jpg",
  "makka": "/images/crops/maize.jpg",
  "मका": "/images/crops/maize.jpg",
  "मक्का": "/images/crops/maize.jpg",

  // 26. Masoor
  "masoor": "/images/crops/masoor.jpg",
  "lentil": "/images/crops/masoor.jpg",
  "red_lentil": "/images/crops/masoor.jpg",

  // 27. Mesta
  "mesta": "/images/crops/mesta.jpg",
  "roselle": "/images/crops/mesta.jpg",
  "kenaf": "/images/crops/mesta.jpg",
  "ambadi": "/images/crops/mesta.jpg",

  // 28. Moong(Green Gram)
  "moong_green_gram": "/images/crops/moong_green_gram.jpg",
  "moonggreengram": "/images/crops/moong_green_gram.jpg",
  "moong": "/images/crops/moong_green_gram.jpg",
  "green_gram": "/images/crops/moong_green_gram.jpg",

  // 29. Moth
  "moth": "/images/crops/moth.jpg",
  "moth_bean": "/images/crops/moth.jpg",
  "matki": "/images/crops/moth.jpg",

  // 30. Niger seed
  "niger_seed": "/images/crops/niger_seed.jpg",
  "nigerseed": "/images/crops/niger_seed.jpg",
  "niger": "/images/crops/niger_seed.jpg",
  "ramtil": "/images/crops/niger_seed.jpg",
  "karale": "/images/crops/niger_seed.jpg",

  // 31. Onion
  "onion": "/images/crops/onion.jpg",
  "pyaz": "/images/crops/onion.jpg",
  "kanda": "/images/crops/onion.jpg",

  // 32. Peas & beans (Pulses)
  "peas_beans_pulses": "/images/crops/peas_beans_pulses.jpg",
  "peas_beans": "/images/crops/peas_beans_pulses.jpg",
  "peas_and_beans": "/images/crops/peas_beans_pulses.jpg",
  "peas": "/images/crops/peas_beans_pulses.jpg",
  "matar": "/images/crops/peas_beans_pulses.jpg",

  // 33. Potato
  "potato": "/images/crops/potato.jpg",
  "aloo": "/images/crops/potato.jpg",
  "batata": "/images/crops/potato.jpg",

  // 34. Ragi
  "ragi": "/images/crops/ragi.jpg",
  "finger_millet": "/images/crops/ragi.jpg",
  "nachni": "/images/crops/ragi.jpg",

  // 35. Rapeseed &Mustard
  "rapeseed_mustard": "/images/crops/rapeseed_mustard.jpg",
  "rapeseedmustard": "/images/crops/rapeseed_mustard.jpg",
  "rapeseed": "/images/crops/rapeseed_mustard.jpg",
  "mustard": "/images/crops/rapeseed_mustard.jpg",
  "sarson": "/images/crops/rapeseed_mustard.jpg",
  "mohari": "/images/crops/rapeseed_mustard.jpg",

  // 36. Rice
  "rice": "/images/crops/rice.jpg",
  "paddy": "/images/crops/rice.jpg",
  "dhan": "/images/crops/rice.jpg",
  "bhat": "/images/crops/rice.jpg",
  "तांदूळ": "/images/crops/rice.jpg",
  "चावल": "/images/crops/rice.jpg",
  "भात": "/images/crops/rice.jpg",
  "धान": "/images/crops/rice.jpg",

  // 37. Safflower
  "safflower": "/images/crops/safflower.jpg",
  "kardi": "/images/crops/safflower.jpg",
  "kusum": "/images/crops/safflower.jpg",

  // 38. Sannhamp
  "sannhamp": "/images/crops/sannhamp.jpg",
  "sunn_hemp": "/images/crops/sannhamp.jpg",
  "sunnhemp": "/images/crops/sannhamp.jpg",
  "san": "/images/crops/sannhamp.jpg",
  "tag": "/images/crops/sannhamp.jpg",

  // 39. Sesamum
  "sesamum": "/images/crops/sesamum.jpg",
  "sesame": "/images/crops/sesamum.jpg",
  "til": "/images/crops/sesamum.jpg",

  // 40. Small millets
  "small_millets": "/images/crops/small_millets.jpg",
  "smallmillets": "/images/crops/small_millets.jpg",
  "small_millet": "/images/crops/small_millets.jpg",
  "foxtail_millet": "/images/crops/small_millets.jpg",
  "millets": "/images/crops/small_millets.jpg",

  // 41. Soyabean
  "soyabean": "/images/crops/soyabean.jpg",
  "soybean": "/images/crops/soyabean.jpg",
  "soya": "/images/crops/soyabean.jpg",

  // 42. Sugarcane
  "sugarcane": "/images/crops/sugarcane.jpg",
  "sugar_cane": "/images/crops/sugarcane.jpg",
  "ganna": "/images/crops/sugarcane.jpg",
  "us": "/images/crops/sugarcane.jpg",

  // 43. Sunflower
  "sunflower": "/images/crops/sunflower.jpg",
  "surajmukhi": "/images/crops/sunflower.jpg",
  "suryaphul": "/images/crops/sunflower.jpg",

  // 44. Sweet potato
  "sweet_potato": "/images/crops/sweet_potato.jpg",
  "sweetpotato": "/images/crops/sweet_potato.jpg",
  "shakarkand": "/images/crops/sweet_potato.jpg",
  "ratale": "/images/crops/sweet_potato.jpg",

  // 45. Tapioca
  "tapioca": "/images/crops/tapioca.jpg",
  "cassava": "/images/crops/tapioca.jpg",

  // 46. Tobacco
  "tobacco": "/images/crops/tobacco.jpg",
  "tambaku": "/images/crops/tobacco.jpg",

  // 47. Turmeric
  "turmeric": "/images/crops/turmeric.jpg",
  "haldi": "/images/crops/turmeric.jpg",

  // 48. Urad
  "urad": "/images/crops/urad.jpg",
  "black_gram": "/images/crops/urad.jpg",
  "udid": "/images/crops/urad.jpg",

  // 49. Wheat
  "wheat": "/images/crops/wheat.jpg",
  "gehun": "/images/crops/wheat.jpg",
  "gahu": "/images/crops/wheat.jpg"
};

/**
 * Returns the image URL for a given crop name with robust normalized matching.
 * Falls back to DEFAULT_CROP_IMAGE if no direct or normalized match is found.
 */
export function getCropImageUrl(cropName) {
  if (!cropName) return DEFAULT_CROP_IMAGE;

  // 1. Direct match on exact name
  const trimmed = cropName.trim();
  if (CROP_IMAGE_MAP[trimmed]) {
    return CROP_IMAGE_MAP[trimmed];
  }

  // 2. Normalized match
  const normalizedKey = normalizeCropKey(trimmed);
  if (CROP_IMAGE_MAP[normalizedKey]) {
    return CROP_IMAGE_MAP[normalizedKey];
  }

  // 3. Partial / token match
  const tokens = normalizedKey.split("_").filter(Boolean);
  for (const token of tokens) {
    if (token.length >= 3 && CROP_IMAGE_MAP[token]) {
      return CROP_IMAGE_MAP[token];
    }
  }

  return DEFAULT_CROP_IMAGE;
}

/**
 * Image error handler that replaces broken image source with the default fallback.
 * Prevents continuous error looping by unbinding onError.
 */
export function handleCropImageError(e) {
  if (e && e.target) {
    e.target.onerror = null;
    e.target.src = DEFAULT_CROP_IMAGE;
  }
}
