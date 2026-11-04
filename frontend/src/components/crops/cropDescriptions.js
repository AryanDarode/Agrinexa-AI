/**
 * Agronomic crop descriptions, categories, and dynamic stage timelines
 * for Agrinexa Crop Recommendation & Crop Details Experience.
 */

export const CROP_DESCRIPTIONS = {
  "cotton": {
    en: "High-value commercial cash crop with deep root system, ideal for black soils (Regur) and well-drained loams.",
    hi: "काली और दोमट मिट्टी के लिए उपयुक्त प्रमुख व्यावसायिक नकदी फसल, जो गहरी जड़ों के साथ सूखा सहनशील है।",
    mr: "काळ्या कसदार आणि उत्तम निचऱ्याच्या जमिनीसाठी अनुकूल, खोल मुळांचे महत्त्वाचे नगदी पीक."
  },
  "cotton_lint": {
    en: "Premier fiber cash crop well-adapted to Maharashtra black soils with favorable monsoon rainfall response.",
    hi: "महाराष्ट्र की काली मिट्टी के लिए उपयुक्त प्रमुख रेशा नकदी फसल, जो मानसूनी बारिश में उत्कृष्ट उपज देती है।",
    mr: "महाराष्ट्रातील काळ्या जमिनीसाठी अत्यंत योग्य, दर्जेदार धाग्याचे महत्त्वाचे नगदी पीक."
  },
  "soybean": {
    en: "High-protein oilseed and pulse crop that enriches soil through biological nitrogen fixation.",
    hi: "उच्च प्रोटीन युक्त तिलहन व दलहनी फसल, जो जैविक नाइट्रोजन स्थिरीकरण द्वारा मिट्टी की उर्वरता बढ़ाती है।",
    mr: "उच्च प्रथिनयुक्त गळीतधान्य व कडधान्य पीक, जे हवेतील नत्र जमिनीत स्थिर करून सुपीकता वाढवते."
  },
  "rice": {
    en: "Staple cereal grain requiring fertile clay-loam soils and reliable moisture during vegetative tillering.",
    hi: "प्रमुख खाद्यान्न फसल जिसे उपजाऊ चिकनी दोमट मिट्टी और वानस्पतिक कल्ले फूटने के दौरान पर्याप्त नमी चाहिए।",
    mr: "प्रमुख अन्नधान्य पीक, ज्यास सुपीक चिकणमाती आणि फुटवे फुटण्याच्या काळात भरपूर ओलावा आवश्यक असतो."
  },
  "wheat": {
    en: "Premier rabi cereal crop that thrives in cool winter temperatures with timely crown root irrigation.",
    hi: "रबी मौसम की प्रमुख खाद्यान्न फसल जो ठंडे मौसम और मुकुट जड़ (CRI) के समय समय पर सिंचाई में सर्वोत्तम उपज देती है।",
    mr: "थंड हवामानात उत्तम वाढणारे रब्बी हंगामातील प्रमुख अन्नधान्य पीक, ज्यास योग्य वेळी मुकुट मुळांचे पाणी आवश्यक असते."
  },
  "sugarcane": {
    en: "High-biomass annual cash crop requiring deep fertile soils, abundant sunshine, and steady irrigation.",
    hi: "गहरी उपजाऊ मिट्टी, भरपूर धूप और निरंतर सिंचाई की आवश्यकता वाली उच्च बायोमास वाली वार्षिक नकदी फसल।",
    mr: "खोल सुपीक जमीन, भरपूर सूर्यप्रकाश आणि नियमित पाण्याची आवश्यकता असलेले दीर्घकालीन महत्त्वाचे नगदी पीक."
  },
  "maize": {
    en: "High-yielding versatile cereal crop requiring well-drained loams, warm temperatures, and balanced nutrition.",
    hi: "उत्कृष्ट जल निकासी वाली दोमट मिट्टी और संतुलित पोषण चाहने वाली उच्च उपज देने वाली बहुमुखी अनाज फसल।",
    mr: "उत्तम निचरा होणाऱ्या जमिनीसाठी अनुकूल, भरपूर उत्पादन देणारे आणि जनावरांच्या चाऱ्यासाठी उपयुक्त तृणधान्य."
  },
  "groundnut": {
    en: "Nutritious oilseed legume thriving in friable, sandy loam soils facilitating smooth peg penetration.",
    hi: "हल्की भुरभुरी और रेतीली दोमट मिट्टी में आसानी से पेग प्रवेश करने वाली पोषक तिलहनी दलहन फसल।",
    mr: "भुसभुशीत आणि वालुकामय पोयट्याच्या जमिनीत उत्तम वाढणारे, शेंगांचे भरपूर उत्पादन देणारे तेलबिया पीक."
  },
  "gram": {
    en: "Hardy rabi legume with deep taproot, thriving on conserved monsoon sub-soil moisture.",
    hi: "गहरी मूसला जड़ वाली रबी दलहन फसल, जो मिट्टी में संरक्षित मानसूनी नमी पर बेहतरीन उपज देती है।",
    mr: "जमिनीत साठलेल्या पावसाच्या ओलाव्यावर उत्तम वाढणारे, पाण्याचा ताण सहन करणारे रब्बीतील प्रमुख कडधान्य."
  },
  "chickpea": {
    en: "Drought-resilient rabi pulse crop suited for medium-to-deep black soils with low water requirement.",
    hi: "कम पानी की आवश्यकता और मध्यम से गहरी काली मिट्टी के लिए उपयुक्त सूखा-सहनशील रबी दलहन फसल।",
    mr: "कमी पाण्यात येणारे, मध्यम ते खोल काळ्या जमिनीसाठी अत्यंत फायदेशीर व प्रथिनयुक्त रब्बी कडधान्य."
  },
  "tur": {
    en: "Deep-rooted drought-hardy pulse crop, ideal for sole cropping and intercropping with soybean or cotton.",
    hi: "गहरी जड़ों वाली सूखा सहनशील दलहन फसल, जो सोयाबीन या कपास के साथ अंतरफसल के लिए भी आदर्श है।",
    mr: "खोल मुळांचे अवर्षणप्रतिकारक कडधान्य पीक, जे सोयाबीन व कपाशीसोबत आंतरपीक म्हणूनही अत्यंत फायदेशीर ठरते."
  },
  "onion": {
    en: "High-value commercial bulb vegetable requiring friable loams, cool vegetative stage, and dry maturity.",
    hi: "भुरभुरी दोमट मिट्टी, शुरुआती ठंडी जलवायु और पकने के समय शुष्क मौसम चाहने वाली उच्च मूल्य कंद सब्जी फसल।",
    mr: "उत्तम निचऱ्याच्या भुसभुशीत जमिनीत येणारे, बाजारात मोठा नफा देणारे आणि साठवणुकीस योग्य कांदा पीक."
  },
  "turmeric": {
    en: "Valuable rhizome spice and medicinal crop requiring rich organic matter, friable loams, and partial shade.",
    hi: "भरपूर जैविक खाद और भुरभुरी दोमट मिट्टी की आवश्यकता वाली मूल्यवान कंद मसाला व औषधीय फसल।",
    mr: "भरपूर सेंद्रिय खते आणि भुसभुशीत जमीन लागणारे, आरोग्यासाठी वरदान ठरणारे उच्च मूल्याचे मसाल्याचे पीक."
  },
  "bajra": {
    en: "Drought-hardy pearl millet crop thriving in light soils with minimal water and high heat tolerance.",
    hi: "कम पानी और उच्च तापमान सहन करने वाली हल्की मिट्टी के लिए आदर्श पोषक कदन्न (मिलेट) फसल।",
    mr: "हलक्या ते मध्यम जमिनीत कमी पाण्यात हमखास उत्पादन देणारे, पौष्टिक बाजरी पीक."
  },
  "jowar": {
    en: "Nutritious sorghum grain and fodder crop with excellent drought resilience in rainfed drylands.",
    hi: "सूखा सहनशील पोषक खाद्यान्न और पौष्टिक चारे वाली प्रमुख फसल जो वर्षा आधारित क्षेत्रों में फलती-फूलती है।",
    mr: "कमी पाऊसमान असलेल्या भागातही उत्तम वाढणारे, ज्वारीचे पौष्टिक धान्य आणि उत्कृष्ट जनावरांचा चारा देणारे पीक."
  },
  "sunflower": {
    en: "High-value oilseed crop with drought tolerance and adaptability to diverse agro-climatic zones across Maharashtra.",
    hi: "महाराष्ट्र के विभिन्न कृषि-जलवायु क्षेत्रों के अनुकूल और सूखा-सहनशील मूल्यवान तिलहनी फसल।",
    mr: "कमी पाण्यात येणारे, विविध प्रकारच्या जमिनीत उत्तम वाढणारे आणि दर्जेदार खाद्यतेल देणारे महत्त्वाचे तेलबिया पीक."
  },
  "safflower": {
    en: "Drought-hardy rabi oilseed crop requiring minimal water, highly suited for residual moisture in black soils.",
    hi: "काली मिट्टी में संरक्षित नमी पर उगने वाली कम पानी चाहने वाली रबी मौसम की सूखा-सहनशील तिलहनी फसल।",
    mr: "रब्बी हंगामात कमी पाण्यावर व जमिनीतील ओलाव्यावर हमखास उत्पादन देणारे अवर्षणप्रतिकारक करडई पीक."
  },
  "banana": {
    en: "High-return tropical fruit crop requiring well-drained fertile loams, steady irrigation, and warm temperatures.",
    hi: "उत्कृष्ट जल निकासी और निरंतर सिंचाई चाहने वाली उच्च आय देने वाली प्रमुख बागवानी फल फसल।",
    mr: "भरपूर नफा देणारे आणि बारमाही पाण्याची सोय असलेल्या भागात उत्तम वाढणारे प्रमुख बागायती फळपीक."
  },
  "pomegranate": {
    en: "Drought-hardy horticulture fruit crop ideal for semi-arid zones with well-drained light-to-medium soils.",
    hi: "अर्ध-शुष्क क्षेत्रों और हल्की से मध्यम जल निकासी वाली मिट्टी के लिए उपयुक्त सूखा-सहनशील मूल्यवान फल फसल।",
    mr: "कमी पाण्यात व हलक्या ते मध्यम जमिनीत भरघोस नफा देणारे, कोरडवाहू भागासाठी वरदान ठरणारे डाळिंब पीक."
  },
  "moong": {
    en: "Short-duration pulse crop that enriches soil through atmospheric nitrogen fixation and fits multiple crop rotations.",
    hi: "कम अवधि की दलहनी फसल जो मिट्टी में नाइट्रोजन स्थिरीकरण कर उर्वरता बढ़ाती है और फसल चक्र के लिए आदर्श है।",
    mr: "कमी कालावधीचे, जमिनीची सुपीकता वाढवणारे आणि दुबार पिकासाठी अत्यंत योग्य असे महत्त्वाचे कडधान्य."
  },
  "urad": {
    en: "Nutritious blackgram pulse crop thriving in warm climates with high protein and soil restorative value.",
    hi: "उच्च प्रोटीन और मिट्टी की उर्वरता बढ़ाने वाली गर्म जलवायु में फलने-फूलने वाली प्रमुख दलहन फसल।",
    mr: "कमी दिवसांत येणारे, प्रथिनांनी समृद्ध आणि शेताची पोत सुधारणारे महत्त्वाचे उडीद पीक."
  }
};

export const CROP_CATEGORIES = {
  "cotton": { en: "Fiber & Cash Crop", hi: "रेशा व नकदी फसल", mr: "धागा व नगदी पीक" },
  "cotton_lint": { en: "Fiber & Cash Crop", hi: "रेशा व नकदी फसल", mr: "धागा व नगदी पीक" },
  "soybean": { en: "Oilseed & Legume", hi: "तिलहन व दलहन", mr: "गळीतधान्य व कडधान्य" },
  "rice": { en: "Cereal Grain", hi: "प्रमुख खाद्यान्न", mr: "प्रमुख अन्नधान्य" },
  "wheat": { en: "Rabi Cereal", hi: "रबी खाद्यान्न", mr: "रब्बी अन्नधान्य" },
  "sugarcane": { en: "Perennial Cash Crop", hi: "वार्षिक नकदी फसल", mr: "वार्षिक नगदी पीक" },
  "maize": { en: "Cereal Grain & Fodder", hi: "अनाज व चारा फसल", mr: "तृणधान्य व चारा पीक" },
  "groundnut": { en: "Oilseed Legume", hi: "तिलहनी दलहन", mr: "तेलबिया कडधान्य" },
  "gram": { en: "Rabi Pulse Legume", hi: "रबी दलहन", mr: "रब्बी कडधान्य" },
  "chickpea": { en: "Rabi Pulse Legume", hi: "रबी दलहन", mr: "रब्बी कडधान्य" },
  "tur": { en: "Kharif Pulse Crop", hi: "खरीफ दलहन", mr: "खरीप कडधान्य" },
  "onion": { en: "Horticulture Bulb Crop", hi: "कंद सब्जी फसल", mr: "भाजीपाला कांदा पीक" },
  "turmeric": { en: "Rhizome Spice Crop", hi: "मसाला व औषधी फसल", mr: "मसाला व औषधी पीक" },
  "bajra": { en: "Nutri-Cereal Millet", hi: "पोषक मोटा अनाज", mr: "पौष्टिक भरडधान्य" },
  "jowar": { en: "Nutri-Cereal Millet", hi: "पोषक मोटा अनाज", mr: "पौष्टिक भरडधान्य" },
  "sunflower": { en: "Oilseed Crop", hi: "तिलहन फसल", mr: "तेलबिया पीक" },
  "safflower": { en: "Rabi Oilseed Crop", hi: "रबी तिलहन फसल", mr: "रब्बी तेलबिया पीक" },
  "banana": { en: "Horticulture Fruit Crop", hi: "बागवानी फल फसल", mr: "बागायती फळपीक" },
  "pomegranate": { en: "Arid Fruit Crop", hi: "उष्णकटिबंधीय फल फसल", mr: "फळबाग पीक" },
  "moong": { en: "Short Pulse Legume", hi: "कम अवधि दलहन", mr: "कमी कालावधी कडधान्य" },
  "urad": { en: "Nutritious Pulse Crop", hi: "पोषक दलहन", mr: "पौष्टिक कडधान्य" }
};

/**
 * Normalizes crop name into lookup key
 */
function cleanKey(name) {
  if (!name) return "";
  const n = name.toLowerCase().trim();
  if (n.includes("cotton")) return "cotton_lint";
  if (n.includes("soybean") || n.includes("soyabean")) return "soybean";
  if (n.includes("rice") || n.includes("paddy")) return "rice";
  if (n.includes("wheat")) return "wheat";
  if (n.includes("sugarcane")) return "sugarcane";
  if (n.includes("maize")) return "maize";
  if (n.includes("groundnut") || n.includes("peanut")) return "groundnut";
  if (n.includes("tur") || n.includes("arhar") || n.includes("pigeon")) return "tur";
  if (n.includes("gram") || n.includes("chickpea") || n.includes("chana")) return "chickpea";
  if (n.includes("onion")) return "onion";
  if (n.includes("turmeric")) return "turmeric";
  if (n.includes("bajra")) return "bajra";
  if (n.includes("jowar") || n.includes("sorghum")) return "jowar";
  if (n.includes("sunflower")) return "sunflower";
  if (n.includes("safflower") || n.includes("karadi")) return "safflower";
  if (n.includes("banana")) return "banana";
  if (n.includes("pomegranate") || n.includes("dalimb")) return "pomegranate";
  if (n.includes("moong") || n.includes("green gram")) return "moong";
  if (n.includes("urad") || n.includes("black gram") || n.includes("blackgram")) return "urad";
  return n.replace(/[^a-z0-9]/g, "_");
}

export function getCropDescription(cropName, language = "en") {
  const key = cleanKey(cropName);
  const item = CROP_DESCRIPTIONS[key];
  if (item && item[language]) return item[language];
  if (item && item.en) return item.en;

  if (language === "mr") {
    return "तुमच्या जिल्ह्याच्या माती व हवामानास अनुकूल, आर्थिकदृष्ट्या फायदेशीर शिफारस केलेले पीक.";
  }
  if (language === "hi") {
    return "आपके जिले की मिट्टी और जलवायु के अनुकूल, आर्थिक रूप से लाभदायक अनुशंसित फसल।";
  }
  return "Economically viable crop suited for regional soil profiles, agro-climatic conditions, and seasonal calendar.";
}

export function getCropCategory(cropName, language = "en") {
  const key = cleanKey(cropName);
  const item = CROP_CATEGORIES[key];
  if (item && item[language]) return item[language];
  if (item && item.en) return item.en;
  return language === "mr" ? "शिफारस केलेले पीक" : language === "hi" ? "अनुशंसित फसल" : "Recommended Crop";
}

/**
 * Returns dynamic, crop-calibrated journey timeline stages with calculated calendar dates
 */
export function getCropJourneyStages(cropName, totalDuration = 120, plannedSowingDateStr = null, language = "en") {
  const isMr = language === "mr";
  const isHi = language === "hi";
  const duration = Math.max(70, Number(totalDuration) || 120);

  // Compute base calendar date if farmer selected planned date
  let anchor = null;
  if (plannedSowingDateStr) {
    anchor = new Date(plannedSowingDateStr);
    if (isNaN(anchor.getTime())) anchor = null;
  }

  const formatOffset = (startOffset, endOffset) => {
    if (!anchor) return null;
    const s = new Date(anchor.getTime() + startOffset * 24 * 60 * 60 * 1000);
    const e = new Date(anchor.getTime() + endOffset * 24 * 60 * 60 * 1000);
    const sStr = s.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const eStr = e.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return startOffset === endOffset ? sStr : `${sStr} – ${eStr}`;
  };

  // Build 7 crop-calibrated stages proportional to crop cycle
  const stages = [
    {
      num: 1,
      key: "land_prep",
      name: isMr ? "जमीन व मशागत तयारी" : isHi ? "भूमि व खेत तैयारी" : "Land & Soil Preparation",
      daysRange: isMr ? "दिवस -१५ ते -१" : isHi ? "दिन -15 से -1" : "Days -15 to -1",
      dateRange: formatOffset(-15, -1),
      summary: isMr
        ? "खोल नांगरणी, २ वखराच्या पाळ्या आणि चांगले कुजलेले शेणखत (FYM) जमिनीत मिसळणे."
        : isHi
        ? "गहरी जुताई, पाटा चलाना और सड़ी हुई गोबर की खाद (FYM) मिट्टी में मिलाना।"
        : "Deep summer ploughing, 2 harrowings, and incorporation of well-rotted FYM/compost.",
      weatherTip: isMr ? "जमिनीत वाफसा असतानाच मशागत करा" : isHi ? "खेत में वापसा स्थिति पर जुताई करें" : "Plough at optimal soil moisture (wapsa)"
    },
    {
      num: 2,
      key: "seed_prep",
      name: isMr ? "बियाणे निवड व बीजप्रक्रिया" : isHi ? "बीज चयन व बीज उपचार" : "Seed Selection & Bio-Treatment",
      daysRange: isMr ? "दिवस -३ ते ०" : isHi ? "दिन -3 से 0" : "Days -3 to 0",
      dateRange: formatOffset(-3, 0),
      summary: isMr
        ? "प्रमाणित बियाणे वापरून ट्रायकोडर्मा व जैविक खताची (रायझोबियम/PSB) बीजप्रक्रिया करणे."
        : isHi
        ? "प्रमाणित बीज लेकर ट्राइकोडर्मा और जैव उर्वरक (राइजोबियम/PSB) से बीज उपचार करें।"
        : "Select certified high-germination seed. Treat with Trichoderma and bio-fertilizer cultures.",
      weatherTip: isMr ? "बीजप्रक्रिया सावलीत करा व सुकवा" : isHi ? "छांव में बीज सुखाएं" : "Dry treated seed in shade; protect from direct sun"
    },
    {
      num: 3,
      key: "sowing",
      name: isMr ? "पेरणी व पायाभूत खत मात्रा" : isHi ? "बुवाई व बेसल खाद प्रबंधन" : "Sowing & Basal Fertilizer Placement",
      daysRange: isMr ? "दिवस ० ते २" : isHi ? "दिन 0 से 2" : "Days 0 to 2",
      dateRange: formatOffset(0, 2),
      summary: isMr
        ? "योग्य अंतर व खोलीवर बियाणे टोकणे/पेरणे आणि शिफारशीत NPK खताचा पायाभूत डोस देणे."
        : isHi
        ? "उचित दूरी व गहराई पर बुवाई करें और संतुलित NPK बेसल खुराक डालें।"
        : "Line sowing at recommended spacing and depth. Apply balanced basal NPK nutrition in furrows.",
      weatherTip: isMr ? "सतत मुसळधार पावसाचा अंदाज असल्यास पेरणी पुढे ढकला" : isHi ? "भारी बारिश के तुरंत पहले बुवाई से बचें" : "Avoid sowing immediately before an intense cloudburst"
    },
    {
      num: 4,
      key: "germination",
      name: isMr ? "उगवण व रोपांची संख्या तपासणी" : isHi ? "अंकुरण व पौध संख्या निरीक्षण" : "Germination & Plant Density Check",
      daysRange: isMr ? `दिवस ७ ते ${Math.round(duration * 0.12)}` : isHi ? `दिन 7 से ${Math.round(duration * 0.12)}` : `Days 7 to ${Math.round(duration * 0.12)}`,
      dateRange: formatOffset(7, Math.round(duration * 0.12)),
      summary: isMr
        ? "उगवणीची टक्केवारी तपासा, नांग्या पडल्या असल्यास तातडीने नांग्या भरा (गॅप फिलिंग)."
        : isHi
        ? "अंकुरण प्रतिशत जांचें, पौधे कम हों तो 10 दिन के भीतर गैप फिलिंग पूरा करें।"
        : "Assess seedling emergence. Perform gap-filling within 10 days for uniform plant density.",
      weatherTip: isMr ? "कीटक व पक्ष्यांच्या नुकसानीवर लक्ष ठेवा" : isHi ? "कीट व पक्षियों से बचाव करें" : "Monitor for cutworms and surface crusting"
    },
    {
      num: 5,
      key: "weeding_nutrition",
      name: isMr ? "खुरपणी, कोळपणी व नत्र खत डोस" : isHi ? "निराई-गुड़ाई व यूरिया टॉप-ड्रेसिंग" : "Weed Management & Nutrient Boost",
      daysRange: isMr ? `दिवस ${Math.round(duration * 0.18)} ते ${Math.round(duration * 0.32)}` : isHi ? `दिन ${Math.round(duration * 0.18)} से ${Math.round(duration * 0.32)}` : `Days ${Math.round(duration * 0.18)} to ${Math.round(duration * 0.32)}`,
      dateRange: formatOffset(Math.round(duration * 0.18), Math.round(duration * 0.32)),
      summary: isMr
        ? "पहिले कोळपणी/खुरपणी करून शेत तणमुक्त ठेवा आणि ओल असताना नत्राचा पहिला हप्ता द्या."
        : isHi
        ? "खेत को खरपतवार मुक्त रखने के लिए पहली गुड़ाई करें और मिट्टी में नमी पर यूरिया दें।"
        : "Inter-cultivation (kolpa/hoeing) to eradicate weeds. Apply first split nitrogen top-dressing in moist soil.",
      weatherTip: isMr ? "तण काढण्यासाठी कोरडा उघडिपीचा दिवस निवडा" : isHi ? "धूप वाले दिन निराई करें" : "Weed on clear sunny days so weeds dry fast"
    },
    {
      num: 6,
      key: "flowering_scouting",
      name: isMr ? "फुलधारणा, फळधारणा व कीड नियंत्रण" : isHi ? "फूल, फली विकास व कीट निगरानी" : "Flowering, Pod/Boll Development & Scouting",
      daysRange: isMr ? `दिवस ${Math.round(duration * 0.40)} ते ${Math.round(duration * 0.65)}` : isHi ? `दिन ${Math.round(duration * 0.40)} से ${Math.round(duration * 0.65)}` : `Days ${Math.round(duration * 0.40)} to ${Math.round(duration * 0.65)}`,
      dateRange: formatOffset(Math.round(duration * 0.40), Math.round(duration * 0.65)),
      summary: isMr
        ? "फुलधारणा काळात पाण्याचा ताण पडू देऊ नका. कामगंध सापळे व चिकट सापळे लावून कीड नियंत्रण करा."
        : isHi
        ? "फूल व फली बनते समय नमी बनाए रखें। फेरोमोन ट्रैप से कीटों की सतत निगरानी करें।"
        : "Critical moisture stress avoidance at flowering. Install pheromone and yellow sticky traps for scouting.",
      weatherTip: isMr ? "फुलोऱ्यात तुषार सिंचन टाळा; जमिनीतून पाणी द्या" : isHi ? "फूलों पर तेज छिड़काव से बचें" : "Avoid overhead sprinkler during peak pollen release"
    },
    {
      num: 7,
      key: "maturity_harvest",
      name: isMr ? "परिपक्वता, काढणी व सुरक्षित साठवणूक" : isHi ? "परिपक्वता, कटाई व सुरक्षित भंडारण" : "Maturity Inspection, Harvest & Safe Storage",
      daysRange: isMr ? `दिवस ${Math.round(duration * 0.85)} ते ${duration}` : isHi ? `दिन ${Math.round(duration * 0.85)} से ${duration}` : `Days ${Math.round(duration * 0.85)} to ${duration}`,
      dateRange: formatOffset(Math.round(duration * 0.85), duration),
      summary: isMr
        ? "८०% शेंगा/दाणे पिवळे पडल्यावर काढणी करा, उन्हात योग्य ओलाव्यापर्यंत वाळवून साठवा."
        : isHi
        ? "80% फलियां पकने पर कटाई करें। 9-10% सुरक्षित नमी तक सुखाकर भंडारण करें।"
        : "Harvest when 80%+ pods/heads reach physiological maturity. Dry to safe moisture (<10%) for storage.",
      weatherTip: isMr ? "काढणीसाठी कोरड्या स्वच्छ हवामानाची निवड करा" : isHi ? "साफ मौसम में कटाई करें" : "Ensure dry weather forecast before initiating harvest"
    }
  ];

  return stages;
}

export function getEstimatedDuration(cropName) {
  const n = (cropName || "").toLowerCase();
  if (n.includes("sugarcane")) return 365;
  if (n.includes("turmeric")) return 250;
  if (n.includes("cotton")) return 160;
  if (n.includes("tur") || n.includes("arhar") || n.includes("pigeon")) return 150;
  if (n.includes("soybean")) return 100;
  if (n.includes("groundnut") || n.includes("peanut")) return 110;
  if (n.includes("gram") || n.includes("chickpea") || n.includes("chana")) return 110;
  if (n.includes("maize")) return 115;
  if (n.includes("onion")) return 120;
  if (n.includes("wheat")) return 120;
  if (n.includes("rice") || n.includes("paddy")) return 120;
  return 120;
}

