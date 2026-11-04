/**
 * Agrinexa — Crop Journey Multilingual Localization
 * Provides natural Hindi (हिन्दी) and Marathi (मराठी) agricultural translations
 * for crop stages, task titles, action descriptions, agronomic insights, and weather alerts.
 */

export const STAGE_TRANSLATIONS = {
  "Land Preparation": {
    hi: "भूमि तैयारी",
    mr: "जमीन मशागत"
  },
  "Seed Preparation": {
    hi: "बीज तैयारी",
    mr: "बियाणे तयारी"
  },
  "Sowing": {
    hi: "बुवाई",
    mr: "पेरणी"
  },
  "Germination & Establishment": {
    hi: "अंकुरण व स्थापना",
    mr: "उगवण व स्थिरीकरण"
  },
  "Early Vegetative Growth": {
    hi: "प्रारंभिक फसल वृद्धि",
    mr: "सुरुवातीची शाकीय वाढ"
  },
  "Vegetative Growth": {
    hi: "फसल वृद्धि",
    mr: "शाकीय वाढ"
  },
  "Squaring & Flowering": {
    hi: "कलिका व फूल अवस्था",
    mr: "पात्या व फुलधारणा"
  },
  "Flowering / Reproductive": {
    hi: "फूल अवस्था",
    mr: "फुलधारणा अवस्था"
  },
  "Grain / Pod Development": {
    hi: "फली व दाना विकास",
    mr: "शेंगा व दाणे भरणे"
  },
  "Maturity": {
    hi: "परिपक्वता अवस्था",
    mr: "पक्वता अवस्था"
  },
  "Harvesting": {
    hi: "फसल कटाई",
    mr: "पिक काढणी"
  },
  "Planting Preparation": {
    hi: "रोपाई तैयारी",
    mr: "लागवड पूर्वतयारी"
  },
  "Planting": {
    hi: "रोपाई",
    mr: "लागवड"
  },
  "Tillering": {
    hi: "कल्ले फूटना",
    mr: "फुटवे फुटणे"
  },
  "Grand Growth": {
    hi: "तीव्र वाढ अवस्था",
    mr: "जोमदार वाढीचा काळ"
  },
  "Maturity & Harvest": {
    hi: "परिपक्वता व कटाई",
    mr: "पक्वता व तोडणी"
  },
  "Early Establishment": {
    hi: "शुरुआती अवस्था",
    mr: "सुरुवातीचा टप्पा"
  },
  "General Management": {
    hi: "सामान्य प्रबंधन",
    mr: "सामान्य व्यवस्थापन"
  },
  "Initiating Journey": {
    hi: "यात्रा प्रारंभ",
    mr: "प्रवास प्रारंभ"
  },
  "Planning Phase (Pre-Sowing)": {
    hi: "योजना चरण (बुवाई पूर्व)",
    mr: "नियोजन टप्पा (पेरणीपूर्व)"
  }
};

import { CROP_NAME_TRANSLATIONS, getCropDisplayName } from "../../utils/agriculturalI18n";
export { CROP_NAME_TRANSLATIONS };

export const TASK_TRANSLATIONS = {
  // 1. Land & Soil Preparation
  land_prep: {
    hi: {
      task_name: "भूमि व खेत की तैयारी",
      stage: "भूमि तैयारी",
      description: "गहरी जुताई के बाद 2 बार हैरो/पाटा चलाएं। मिट्टी की जलधारण क्षमता बढ़ाने के लिए अच्छी तरह सड़ी हुई गोबर की खाद (FYM) या कम्पोस्ट मिलाएं।",
      why_it_matters: "मिट्टी को भुरभुरा और खरपतवार मुक्त बनाता है, कठोर परत को तोड़ता है और जड़ों के विकास के लिए पर्याप्त वायु संचार सुनिश्चित करता है।",
      weather_warning: "खेत में मध्यम नमी (वापसा स्थिति) होने पर ही जुताई करें; अत्यधिक गीली चिपचिपी मिट्टी में काम करने से बचें।"
    },
    mr: {
      task_name: "जमीन व शेताची मशागत",
      stage: "जमीन मशागत",
      description: "खोल नांगरणी करून २ वखराच्या पाळ्या द्या. ओलावा टिकवून ठेवण्यासाठी चांगले कुजलेले शेणखत किंवा कंपोस्ट वरच्या मातीत मिसळा.",
      why_it_matters: "जमीन भुसभुशीत व तणमुक्त होते, जमिनीचा कठीण थर फुटतो आणि मुळांच्या निरोगी वाढीसाठी हवा खेळती राहते.",
      weather_warning: "जमिनीत योग्य वाफसा असतानाच मशागत करा; दलदलीच्या किंवा अति ओल्या मातीत नांगरणी टाळा."
    }
  },

  // 2. Seed Selection & Bio-Fungicide Treatment
  seed_treatment: {
    hi: {
      task_name: "बीज चयन एवं जैव-कवकनाशी उपचार",
      stage: "बीज तैयारी",
      description: "प्रमाणित उच्च अंकुरण क्षमता वाले बीज चुनें। बुवाई से पूर्व ट्राइकोडर्मा विरिडी (4 ग्राम/किग्रा) और जैव उर्वरक (राइजोबियम / एजोटोबैक्टर / PSB) से उपचारित करें।",
      why_it_matters: "अंकुरित कोमल पौधों को बीज व मिट्टी जनित फफूंद रोगों जैसे कॉलर रॉट और आद्रगलन (डैम्पिंग ऑफ) से बचाता है।",
      weather_warning: "उपचारित बीजों को छांव में सुखाएं; तेज धूप में बिल्कुल न रखें।"
    },
    mr: {
      task_name: "बियाणे निवड व जैविक बीजप्रक्रिया",
      stage: "बियाणे तयारी",
      description: "प्रमाणित व उच्च उगवणक्षमता असलेले बियाणे निवडा. पेरणीपूर्वी ट्रायकोडर्मा व्हिरिडी (४ ग्रॅम/किलो) आणि जिवाणू संवर्धन (रायझोबियम / अझोटोबॅक्टर / PSB) ची बीजप्रक्रिया करा.",
      why_it_matters: "रोपांचे बियाणे व मातीतून पसरणाऱ्या बुरशीजन्य रोगांपासून (उदा. मूळकुज, कॉलर रॉट) रक्षण होते.",
      weather_warning: "बीजप्रक्रिया सावलीत करा व सुकवा; कडक उन्हात ठेवू नका."
    }
  },

  // 3. Sowing & Basal Fertilizer Application
  sowing_planting: {
    hi: {
      task_name: "बुवाई एवं बेसल खाद का प्रयोग",
      stage: "बुवाई",
      description: "अनुशंसित कतार से कतार की दूरी और उचित गहराई पर बुवाई करें। बीज की नाली के पास NPK खादों की संतुलित बेसल खुराक दें।",
      why_it_matters: "खेत में पौधों की एकसमान संख्या सुनिश्चित करता है और प्रारंभिक जड़ विकास के लिए फास्फोरस तुरंत उपलब्ध कराता है।",
      weather_warning: "खेत में पर्याप्त नमी होने पर ही बुवाई करें; मूसलाधार बारिश या आंधी की संभावना से तुरंत पहले बुवाई न करें।"
    },
    mr: {
      task_name: "पेरणी व पायाभूत खतांचा डोस",
      stage: "पेरणी",
      description: "शिफारशीत अंतर आणि योग्य खोलीवर पेरणी करा. बियाण्याजवळ NPK खतांचा संतुलित पायाभूत (बेसल) डोस द्या.",
      why_it_matters: "रोपांची संख्या एकसमान राहते आणि सुरुवातीच्या मुळांच्या मजबुतीसाठी स्फुरद (फॉस्फरस) लगेच उपलब्ध होते.",
      weather_warning: "जमिनीत पुरेशी ओल असताना पेरणी करा; अति मुसळधार पावसाचा अंदाज असल्यास पेरणी पुढे ढकला."
    }
  },

  // 4. Germination & Plant Population Assessment
  germination_check: {
    hi: {
      task_name: "अंकुरण एवं पौध संख्या का निरीक्षण",
      stage: "अंकुरण व स्थापना",
      description: "खेत में बीजों के अंकुरण की जांच करें। यदि कहीं खाली स्थान हो तो 10 दिनों के भीतर नागा भरें (गैप-फिलिंग) या घने पौधों को विरल करें।",
      why_it_matters: "अच्छी उपज के लिए पौधों की सही संख्या आवश्यक है; देर से नागा भरने पर पौधे असमान रूप से बढ़ते हैं।",
      weather_warning: "प्रारंभिक अंकुरण के समय कटवर्म कीट और पक्षियों के नुकसान पर नजर रखें।"
    },
    mr: {
      task_name: "उगवण व रोपांची संख्या तपासणी",
      stage: "उगवण व स्थिरीकरण",
      description: "शेतात बियाण्यांच्या उगवणीची पाहणी करा. नांग्या पडल्या असल्यास १० दिवसांच्या आत नांग्या भरा (गॅप फिलिंग) किंवा दाट झालेली रोपे विरळ करा.",
      why_it_matters: "चांगल्या उत्पादनासाठी एकरी रोपांची संख्या महत्त्वाची असते; उशिरा नांग्या भरल्यास वाढ असमान होते.",
      weather_warning: "उगवणीच्या सुरुवातीला कसर कीड (कटवर्म) किंवा पक्षांपासून होणाऱ्या नुकसानीवर लक्ष ठेवा."
    }
  },

  // 5. Early Weed Management & Hoeing
  first_weeding: {
    hi: {
      task_name: "प्रारंभिक खरपतवार नियंत्रण एवं गुड़ाई",
      stage: "प्रारंभिक फसल वृद्धि",
      description: "महत्वपूर्ण 20-40 दिनों के दौरान खेत को साफ रखने के लिए हल्की कतार-गुड़ाई (कोल्पा) या हाथ से निराई करें।",
      why_it_matters: "पानी, धूप और पोषक तत्वों के लिए खरपतवारों की प्रतिस्पर्धा समाप्त करता है, जिससे फसल का ओज बढ़ता है।",
      weather_warning: "निराई-गुड़ाई धूप वाले शुष्क दिन करें ताकि उखड़े हुए खरपतवार तुरंत सूख जाएं।"
    },
    mr: {
      task_name: "पहिली खुरपणी व कोळपणी",
      stage: "सुरुवातीची शाकीय वाढ",
      description: "पिकाच्या २० ते ४० दिवसांच्या संवेदनशील काळात उथळ कोळपणी करा किंवा हाताने खुरपणी करून शेत तणमुक्त ठेवा.",
      why_it_matters: "पाणी, सूर्यप्रकाश व अन्नद्रव्यांसाठी तणांची स्पर्धा नष्ट होते आणि पिकाची जोमदार वाढ होते.",
      weather_warning: "खुरपणी किंवा कोळपणी कोरड्या उघडिपीच्या दिवशी करा जेणेकरून उपटलेली तणे लगेच वाळतील."
    }
  },

  // 6. First Split Fertilizer Top-Dressing
  vegetative_topdress: {
    hi: {
      task_name: "प्रथम यूरिया/नाइट्रोजन टॉप-ड्रेसिंग",
      stage: "फसल वृद्धि",
      description: "खेत में पर्याप्त नमी होने पर फसल की कतारों के पास अनुशंसित यूरिया (नाइट्रोजन) की पहली खुराक छिड़कें।",
      why_it_matters: "सक्रिय विकास के दौरान पौधों में कल्ले फूटने, नई शाखाओं और पत्तियों के फैलाव को तेज करता है।",
      weather_warning: "यूरिया को कभी भी सूखी मिट्टी पर या भारी बारिश के तुरंत पहले न डालें, ताकि बर्बादी न हो।"
    },
    mr: {
      task_name: "नत्र खताचा पहिला हप्ता (युरिया टॉप-ड्रेसिंग)",
      stage: "शाकीय वाढ",
      description: "जमिनीत ओल असताना पिकांच्या ओळीलगत शिफारशीत युरियाचा पहिला हप्ता द्या.",
      why_it_matters: "वाढीच्या अवस्थेत फुटवे, फांद्या आणि पानांची संख्या वेगाने वाढण्यासाठी मदत होते.",
      weather_warning: "कोरड्या जमिनीत किंवा जोरदार पावसाच्या आधी युरिया टाकू नका, यामुळे खत वाहून किंवा उडून जाते."
    }
  },

  // 7. Early Pest & Disease Scouting
  pest_scouting_1: {
    hi: {
      task_name: "प्रारंभिक कीट एवं रोग निगरानी",
      stage: "फसल वृद्धि",
      description: "पीले चिपचिपे ट्रैप और फेरोमोन ट्रैप लगाएं। रस चूसक कीटों (माहू, थ्रिप्स, जेसिड) या पत्तियों के धब्बों के लिए पत्तियों के निचले हिस्से की जांच करें।",
      why_it_matters: "आर्थिक क्षति सीमा (ETL) पार करने से पहले समय पर जैविक व सुरक्षित नियंत्रण फसल को सुरक्षित रखता है।",
      weather_warning: "बादल छाए रहने और अधिक आर्द्रता (>75%) पर फफूंद जनित रोगों का प्रकोप बढ़ सकता है।"
    },
    mr: {
      task_name: "कीड व रोग पूर्व-निरीक्षण",
      stage: "शाकीय वाढ",
      description: "पिवळे चिकट सापळे आणि कामगंध सापळे लावा. रसशोषक किडी (मावा, तुडतुडे, थ्रिप्स) आणि पानांवरील ठिपक्यांसाठी पानांच्या खालच्या बाजूची तपासणी करा.",
      why_it_matters: "किडींची संख्या आर्थिक नुकसान पातळी (ETL) ओलांडण्यापूर्वी जैविक नियंत्रण केल्यास पिकाचे नुकसान टळते.",
      weather_warning: "ढगाळ वातावरण आणि हवेतील जास्त आर्द्रता (>७५%) असल्यास बुरशीजन्य रोगांचा प्रादुर्भाव वाढू शकतो."
    }
  },

  // 8. Square Formation (Cotton specific)
  square_formation: {
    hi: {
      task_name: "फूल कलिका (स्क्वायर) विकास व कीट प्रबंधन",
      stage: "कलिका व फूल अवस्था",
      description: "गुलाबी सुंडी के लिए फेरोमोन ट्रैप (5 प्रति हेक्टेयर) लगाएं। कलियों के झड़ने और रस चूसक कीटों का निरीक्षण करें।",
      why_it_matters: "कलियों की अवस्था में समय पर देखभाल करने से टिंडे अधिक संख्या में सुरक्षित रहते हैं।",
      weather_warning: "लगातार बादल और रिमझिम बारिश से तुडतुडे (जेसिड) कीट का प्रकोप बढ़ सकता है।"
    },
    mr: {
      task_name: "पात्या धारणा व बोंडअळी पूर्व-निरीक्षण",
      stage: "पात्या व फुलधारणा",
      description: "गुलाबी बोंडअळीच्या सर्वेक्षणासाठी एकरी २ कामगंध सापळे लावा. पात्या गळ व रसशोषक किडींची पाहणी करा.",
      why_it_matters: "पात्यांच्या अवस्थेत योग्य काळजी घेतल्यास पहिली बोंडे टिकून राहतात आणि उत्पादन वाढते.",
      weather_warning: "सतत ढगाळ हवामान व हलक्या पावसात तुडतुड्यांचा प्रादुर्भाव झपाट्याने वाढू शकतो."
    }
  },

  // 9. Flowering Stage Water & Moisture Management
  flowering_irrigation: {
    hi: {
      task_name: "फूल अवस्था में जल एवं नमी प्रबंधन",
      stage: "फूल अवस्था",
      description: "फूल आते समय मिट्टी में एकसमान नमी बनाए रखें। न तो अधिक सूखा पड़ने दें और न ही खेत में पानी भरने दें।",
      why_it_matters: "फूल आने का समय सबसे संवेदनशील होता है; पानी की कमी से फूल झड़ने लगते हैं और दाने कम बनते हैं।",
      weather_warning: "परागकण के समय दोपहर में फव्वारा (स्प्रिंकलर) सिंचाई से बचें।"
    },
    mr: {
      task_name: "फुलधारणा काळात पाणी व ओलावा व्यवस्थापन",
      stage: "फुलधारणा अवस्था",
      description: "फुलधारणा काळात जमिनीत सतत योग्य ओलावा ठेवा. पाण्याचा ताण किंवा शेतात पाणी साचू देऊ नका.",
      why_it_matters: "फुलोरा ही सर्वात संवेदनशील अवस्था आहे; पाण्याच्या ताणामुळे फुलगळ होते आणि दाणे कमी भरतात.",
      weather_warning: "परागसिंचनाच्या वेळी (दुपारी) तुषार सिंचन टाळा; जमिनीतून पाणी देणे श्रेयस्कर ठरते."
    }
  },

  // 10. Pod / Grain Filling Nutrition & Health
  pod_grain_fill: {
    hi: {
      task_name: "फली/दाना भराव पोषण एवं सुरक्षा",
      stage: "फली व दाना विकास",
      description: "फली छेदक या सुंडी की निगरानी करें। दाना भराव (दूधिया) अवस्था में खेत में नमी सुनिश्चित करें।",
      why_it_matters: "दानों का वजन, आकार और बाजार भाव इसी अवस्था पर निर्भर करता है।",
      weather_warning: "असामयिक बारिश या कीट प्रकोप के लिए मौसम पूर्वानुमान पर नजर रखें।"
    },
    mr: {
      task_name: "दाणे व शेंगा भरणे पोषण आणि संरक्षण",
      stage: "शेंगा व दाणे भरणे",
      description: "घाटे अळी किंवा शेंग पोखरणाऱ्या अळीवर लक्ष ठेवा. दाणे भरण्याच्या दुधी अवस्थेत पुरेसा ओलावा राखा.",
      why_it_matters: "दान्यांचे वजन, आकार आणि प्रतवारी सुधारून एकरी उत्पादनात वाढ होते.",
      weather_warning: "अवकाळी पाऊस किंवा किडींच्या उद्रेकासाठी स्थानिक हवामान अंदाजावर लक्ष ठेवा."
    }
  },

  // 11. Pre-Harvest Inspection & Readiness
  harvest_prep: {
    hi: {
      task_name: "कटाई पूर्व निरीक्षण एवं तैयारी",
      stage: "परिपक्वता अवस्था",
      description: "परिपक्वता के लक्षण जांचें: 85-90% पत्तियां/फलियां भूरी-पीली हो जाएं और दाना कड़ा हो जाए। कटाई से पहले सिंचाई बंद कर दें।",
      why_it_matters: "खेत में प्राकृतिक रूप से सुखाने में मदद करता है और कटाई के बाद फफूंद से सड़न रोकता है।",
      weather_warning: "कटाई शुरू करने से पहले मौसम पूरी तरह साफ और सूखा होने की पुष्टि करें।"
    },
    mr: {
      task_name: "काढणीपूर्व पाहणी व तयारी",
      stage: "पक्वता अवस्था",
      description: "पक्वतेची लक्षणे तपासा: ८५-९०% पाने/शेंगा पिवळसर-तपकिरी होऊन दाणे कडक होतात. काढणीपूर्वी १० दिवस पाणी देणे थांबवा.",
      why_it_matters: "पिकाची नैसर्गिक सुकवण होते आणि साठवणुकीदरम्यान बुरशी लागण्याचा धोका टळतो.",
      weather_warning: "कापणीचे नियोजन करण्यापूर्वी हवामान पूर्णपणे कोरडे व स्वच्छ असल्याची खात्री करा."
    }
  },

  // 12. Harvesting & Safe Sun-Drying
  harvesting: {
    hi: {
      task_name: "फसल कटाई एवं सुरक्षित सुखाना",
      stage: "फसल कटाई",
      description: "शेडिंग (बिखरने) से बचने के लिए सुबह के समय कटाई करें। गहाई करके अनाज को 10-12% से कम सुरक्षित नमी तक धूप में सुखाएं।",
      why_it_matters: "खेत में दाने बिखरने, पक्षियों से नुकसान और भंडारण में फफूंद लगने से बचाता है।",
      weather_warning: "कटाई के बाद उपज को तिरपाल पर रखें और अचानक बारिश से सुरक्षित रखें।"
    },
    mr: {
      task_name: "कापणी, मळणी व सुरक्षित सुकवण",
      stage: "पिक काढणी",
      description: "शेंगा तडकून दाणे सांडू नयेत म्हणून सकाळच्या वेळी कापणी करा. मळणी करून दाण्यांमधील ओलावा १०-१२% खाली येईपर्यंत उन्हात वाळवा.",
      why_it_matters: "शेतात दाणे गळून होणारे नुकसान टळते आणि धान्याला साठवणुकीत बुरशी लागत नाही.",
      weather_warning: "कापणी केलेले धान्य उंचावर ताडपत्रीवर ठेवा आणि अचानक येणाऱ्या पावसापासून झाकून ठेवा."
    }
  },

  // Sugarcane specific
  sugarcane_furrows: {
    hi: {
      task_name: "गहरी नाली निर्माण एवं गोबर खाद प्रयोग",
      stage: "भूमि तैयारी",
      description: "4 से 5 फीट की दूरी पर गहरी नालियां बनाएं। अच्छी तरह सड़ी गोबर की खाद और जैव-कम्पोस्ट मिलाएं।",
      why_it_matters: "जड़ों को मजबूत सहारा देता है और पूरे 12 महीनों तक फसल को पोषण प्रदान करता है।",
      weather_warning: "समान पानी बहाव के लिए नालियों को समतल बनाएं।"
    },
    mr: {
      task_name: "खोल सऱ्या पाडणे व शेणखत वापर",
      stage: "जमीन मशागत",
      description: "४ ते ५ फूट अंतरावर खोल सऱ्या पाडा. चांगले कुजलेले शेणखत व सेंद्रिय खत सरीत मिसळा.",
      why_it_matters: "उसाच्या मुळांना भक्कम आधार मिळतो आणि वर्षभर पिकाला अखंड अन्नद्रव्ये मिळतात.",
      weather_warning: "पाणी समान वाहण्यासाठी सऱ्या एकसमान उतारावर ठेवा."
    }
  },
  sett_treatment: {
    hi: {
      task_name: "गन्ना बेड़ा (सेट्स) चयन व कवकनाशी उपचार",
      stage: "रोपाई तैयारी",
      description: "9-10 माह पुरानी नर्सरी से स्वस्थ 2-3 आंख वाले टुकड़े चुनें। कार्बेन्डाजिम घोल में डुबोकर लगाएं।",
      why_it_matters: "बीज जनित लाल सड़न (रेड रॉट) और कंडुआ (स्मट) रोगों से बचाव करता है।",
      weather_warning: "टुकड़ों को काटने और उपचार के तुरंत बाद लगाएं।"
    },
    mr: {
      task_name: "बेणे निवड व बुरशीनाशक बेणेप्रक्रिया",
      stage: "लागवड पूर्वतयारी",
      description: "९-१० महिन्यांच्या बेणेमळ्यातून २-३ डोळ्यांचे निरोगी बेणे निवडा. कार्बेन्डाझिम द्रावणात बुडवून लावा.",
      why_it_matters: "उसावरील लाल कुजव्या आणि काजळी रोगापासून पूर्ण संरक्षण होते.",
      weather_warning: "बेणे तोडल्यानंतर प्रक्रिया करून लगेच लागवड करा."
    }
  },
  planting: {
    hi: {
      task_name: "गन्ना रोपाई एवं बेसल खाद",
      stage: "रोपाई",
      description: "नालियों में टुकड़ों को सिरे से सिरा मिलाकर रखें और 5-7 सेमी मिट्टी से ढकें। तुरंत हल्का पानी दें।",
      why_it_matters: "आंखों का नम मिट्टी से संपर्क होने पर एकसमान फुटाव होता है।",
      weather_warning: "भारी चिकनी मिट्टी में टुकड़ों को बहुत गहरा न दबाएं।"
    },
    mr: {
      task_name: "ऊस बेणे लागवड व पायाभूत खते",
      stage: "लागवड",
      description: "सऱ्यांमध्ये बेणे एकापुढे एक ठेवून ५-७ सेंमी मातीने झाका. लागवडीनंतर लगेच हलके पाणी द्या.",
      why_it_matters: "डोळ्यांचा ओलसर मातीशी संपर्क येऊन जोमदार व एकसमान उगवण होते.",
      weather_warning: "चोपण किंवा चिकण मातीत बेणे जास्त खोल दाबू नका."
    }
  },
  tillering_earthing: {
    hi: {
      task_name: "कल्ले प्रबंधन एवं मिट्टी चढ़ाना (अर्थिंग-अप)",
      stage: "कल्ले फूटना",
      description: "यूरिया की दूसरी खुराक दें और गन्ने को सहारा देने के लिए हल्की मिट्टी चढ़ाएं।",
      why_it_matters: "कमजोर कल्ले रोकता है और मजबूत मिल योग्य गन्नों की संख्या बढ़ाता है।",
      weather_warning: "मिट्टी में वापसा स्थिति होने पर ही मिट्टी चढ़ाएं।"
    },
    mr: {
      task_name: "फुटवे व्यवस्थापन व बाळ बांधणी",
      stage: "फुटवे फुटणे",
      description: "नत्राचा दुसरा हप्ता द्या आणि उसाला आधार देण्यासाठी हलकी बांधणी (माती लावणे) करा.",
      why_it_matters: "बारीक कमकुवत फुटवे दाबले जातात आणि जाड, दर्जेदार उसांची संख्या वाढते.",
      weather_warning: "जमिनीत वाफसा असतानाच बांधणीचे काम करा."
    }
  },
  trash_mulching: {
    hi: {
      task_name: "गन्ना सूखी पत्ती आच्छादन (ट्रैश मल्चिंग)",
      stage: "तीव्र वाढ अवस्था",
      description: "नालियों में सूखी पत्तियां बिछाएं ताकि नमी सुरक्षित रहे और खरपतवार न उगें।",
      why_it_matters: "वाष्पीकरण 30% तक कम करता है और तेज गर्मी में मिट्टी का तापमान नियंत्रित रखता है।",
      weather_warning: "कंसुआ कीट (शूट बोरर) के लक्षणों पर नजर रखें।"
    },
    mr: {
      task_name: "पाचट आच्छादन व खोडकिडा नियंत्रण",
      stage: "जोमदार वाढीचा काळ",
      description: "ओलावा टिकवण्यासाठी आणि तण रोखण्यासाठी सरीत पाचटाचे आच्छादन करा.",
      why_it_matters: "पाण्याचे बाष्पीभवन ३०% कमी होते आणि उन्हाळ्यात जमिनीचे तापमान नियंत्रित राहते.",
      weather_warning: "खोडकिडीच्या प्रादुर्भावावर (वाळलेले पोंगे) नियमित लक्ष ठेवा."
    }
  },
  maturity_harvest: {
    hi: {
      task_name: "ब्रिक्स मिठास परीक्षण एवं कटाई",
      stage: "परिपक्वता व कटाई",
      description: "हैंड रिफ्रैक्टोमीटर से रस में मिठास (ब्रिक्स > 19%) जांचें। तेज धारदार हंसिया से जमीन की सतह से काटें।",
      why_it_matters: "सबसे अधिक चीनी निचले पोरों में होती है; जमीन से काटने पर अधिक वजन और अच्छी पेड़ी मिलती है।",
      weather_warning: "कटा गन्ना 24-36 घंटों के भीतर चीनी मिल तक पहुंचाएं।"
    },
    mr: {
      task_name: "ब्रिक्स तपासणी व जमिनीलगत ऊस तोडणी",
      stage: "पक्वता व तोडणी",
      description: "रिफ्रॅक्टोमीटरने रसातील ब्रिक्स (१९% पेक्षा जास्त) तपासा. जमिनीलगत धारदार कोयत्याने तोडणी करा.",
      why_it_matters: "उसाच्या खालच्या कांड्यांमध्ये सर्वाधिक साखर असते; जमिनीलगत तोडल्यास उत्पादन वाढते आणि खोडवा चांगला फुटतो.",
      weather_warning: "तोडलेला ऊस २४ ते ३६ तासांच्या आत कारखान्याला पोहोचवा."
    }
  }
};

/**
 * Returns localized task object with task_name, stage, description, why_it_matters, and weather_warning
 */
export function getLocalizedTask(task, language = "en") {
  if (!task) return {};
  if (language === "en") {
    return {
      task_name: task.task_name,
      stage: task.stage,
      description: task.description,
      why_it_matters: task.why_it_matters,
      weather_warning: task.weather_warning
    };
  }

  const langKey = language === "mr" ? "mr" : "hi";

  // 1. Try lookup by task_key
  const key = task.task_key;
  if (key && TASK_TRANSLATIONS[key] && TASK_TRANSLATIONS[key][langKey]) {
    const loc = TASK_TRANSLATIONS[key][langKey];
    return {
      task_name: loc.task_name || task.task_name,
      stage: loc.stage || getLocalizedStage(task.stage, language),
      description: loc.description || task.description,
      why_it_matters: loc.why_it_matters || task.why_it_matters,
      weather_warning: loc.weather_warning || task.weather_warning
    };
  }

  // 2. Try matching by task_name or description substrings
  const nameLower = (task.task_name || "").toLowerCase();
  for (const [tKey, tObj] of Object.entries(TASK_TRANSLATIONS)) {
    if (tObj[langKey]) {
      const match =
        (tKey === "land_prep" && (nameLower.includes("land") || nameLower.includes("plough"))) ||
        (tKey === "seed_treatment" && (nameLower.includes("seed") || nameLower.includes("treatment") || nameLower.includes("fungicide"))) ||
        (tKey === "sowing_planting" && (nameLower.includes("sowing") || nameLower.includes("basal") || nameLower.includes("furrow"))) ||
        (tKey === "germination_check" && (nameLower.includes("germination") || nameLower.includes("population"))) ||
        (tKey === "first_weeding" && (nameLower.includes("weed") || nameLower.includes("hoeing"))) ||
        (tKey === "vegetative_topdress" && (nameLower.includes("top-dressing") || nameLower.includes("urea") || nameLower.includes("nitrogen"))) ||
        (tKey === "pest_scouting_1" && (nameLower.includes("pest") || nameLower.includes("scouting") || nameLower.includes("disease"))) ||
        (tKey === "square_formation" && (nameLower.includes("square") || nameLower.includes("bollworm"))) ||
        (tKey === "flowering_irrigation" && (nameLower.includes("flowering") || nameLower.includes("moisture management"))) ||
        (tKey === "pod_grain_fill" && (nameLower.includes("pod") || nameLower.includes("grain fill"))) ||
        (tKey === "harvest_prep" && (nameLower.includes("pre-harvest") || nameLower.includes("readiness"))) ||
        (tKey === "harvesting" && (nameLower.includes("harvest") || nameLower.includes("drying")));

      if (match) {
        const loc = tObj[langKey];
        return {
          task_name: loc.task_name || task.task_name,
          stage: loc.stage || getLocalizedStage(task.stage, language),
          description: loc.description || task.description,
          why_it_matters: loc.why_it_matters || task.why_it_matters,
          weather_warning: loc.weather_warning || task.weather_warning
        };
      }
    }
  }

  // 3. Fallback stage translation
  return {
    task_name: task.task_name,
    stage: getLocalizedStage(task.stage, language),
    description: task.description,
    why_it_matters: task.why_it_matters,
    weather_warning: task.weather_warning
  };
}

/**
 * Returns localized stage name
 */
export function getLocalizedStage(stageName, language = "en") {
  if (!stageName || language === "en") return stageName || "";
  const langKey = language === "mr" ? "mr" : "hi";
  if (STAGE_TRANSLATIONS[stageName] && STAGE_TRANSLATIONS[stageName][langKey]) {
    return STAGE_TRANSLATIONS[stageName][langKey];
  }
  // Case-insensitive match
  for (const [key, val] of Object.entries(STAGE_TRANSLATIONS)) {
    if (key.toLowerCase() === stageName.toLowerCase() && val[langKey]) {
      return val[langKey];
    }
  }
  return stageName;
}

/**
 * Returns localized crop name
 */
export function getLocalizedCropName(cropName, language = "en") {
  return getCropDisplayName(cropName, language);
}
