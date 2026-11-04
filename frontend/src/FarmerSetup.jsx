import CropIcon from "./components/common/CropIcon";
import React, { useState, useEffect } from "react";
import AgrinexaLogo from "./components/common/AgrinexaLogo.jsx";
import { getTranslation } from "./translations";
import FarmLocationPicker from "./components/common/FarmLocationPicker";
import { apiFetch } from "./utils/apiConfig";
import { parseIndianMobile, normalizeToE164 } from "./utils/phoneUtils";

const SEASONS = [
  {
    id: "Kharif",
    icon: "🌧️",
    title: { en: "Kharif", mr: "खरीप", hi: "खरीफ" },
    desc: { en: "Monsoon (June - Oct)", mr: "पावसाळी हंगाम (जून ते ऑक्टो)", hi: "मानसून मौसम (जून - अक्टू)" },
  },
  {
    id: "Rabi",
    icon: "❄️",
    title: { en: "Rabi", mr: "रब्बी", hi: "रबी" },
    desc: { en: "Winter (Oct - March)", mr: "हिवाळी हंगाम (ऑक्टो ते मार्च)", hi: "सर्दियों का मौसम (अक्टू - मार्च)" },
  },
  {
    id: "Whole Year",
    icon: "☀️",
    title: { en: "Whole Year", mr: "बारमाही", hi: "पूरे साल" },
    desc: { en: "Annual / Perennial", mr: "वार्षिक / उन्हाळी पिके", hi: "वार्षिक / ग्रीष्मकालीन फसलें" },
  },
  {
    id: "Summer",
    icon: "🌞",
    title: { en: "Summer (Zaid)", mr: "उन्हाळी", hi: "ग्रीष्मकालीन" },
    desc: { en: "Summer (Feb - June)", mr: "उन्हाळी (फेब्रु ते जून)", hi: "गर्मी का मौसम (फरव - जून)" },
  },
];

const NOT_SURE_SEASON = {
  id: "Not sure",
  icon: "🤔",
  title: { en: "Not sure yet", mr: "अजून निश्चित नाही", hi: "अभी निश्चित नहीं" },
  desc: {
    en: "Use regional agri-calendar",
    mr: "प्रादेशिक कृषी दिनदर्शिका वापरा",
    hi: "क्षेत्रीय कृषि कैलेंडर उपयोग करें",
  },
};

const CROPS = [
  { id: "Soybean", icon: "🌿", name: { en: "Soybean", mr: "सोयाबीन", hi: "सोयाबीन" } },
  { id: "Cotton", icon: "☁️", name: { en: "Cotton", mr: "कापूस", hi: "कपास" } },
  { id: "Rice", icon: "🌾", name: { en: "Rice", mr: "भात (तांदूळ)", hi: "चावल (धान)" } },
  { id: "Sugarcane", icon: "🎋", name: { en: "Sugarcane", mr: "ऊस", hi: "गन्ना" } },
  { id: "Wheat", icon: "🌾", name: { en: "Wheat", mr: "गहू", hi: "गेहूं" } },
  { id: "Maize", icon: "🌽", name: { en: "Maize", mr: "मका", hi: "मक्का" } },
  { id: "Groundnut", icon: "🥜", name: { en: "Groundnut", mr: "भुईमूग", hi: "मूंगफली" } },
  { id: "Tur", icon: "🫘", name: { en: "Tur / Arhar", mr: "तूर", hi: "अरहर (तूर)" } },
  { id: "Gram", icon: "🫘", name: { en: "Gram / Chana", mr: "हरभरा (चना)", hi: "चना" } },
  { id: "Onion", icon: "🧅", name: { en: "Onion", mr: "कांदा", hi: "प्याज़" } },
  { id: "Turmeric", icon: "🫚", name: { en: "Turmeric", mr: "हळद", hi: "हल्दी" } },
  { id: "Ginger", icon: "🫚", name: { en: "Ginger", mr: "आले", hi: "अदरक" } },
  { id: "Moong", icon: "🫘", name: { en: "Moong", mr: "मूग", hi: "मूंग" } },
  { id: "Urad", icon: "🫘", name: { en: "Urad", mr: "उडीद", hi: "उड़द" } },
  { id: "Jowar", icon: "🌾", name: { en: "Jowar", mr: "ज्वारी", hi: "ज्वार" } },
];

export default function FarmerSetup({
  onComplete,
  language: initialLanguage = "en",
  mobile: initialMobile = "",
  initialData = null,
  onLanguageChange,
  onReverify,
}) {
  const [currentLang, setCurrentLang] = useState(
    () => initialLanguage || localStorage.getItem("agrinexa_language") || "en"
  );

  const [step, setStep] = useState(() => {
    if (initialData) {
      if (!initialData.farmerName && !initialData.farmer_name) return 1;
      if (!initialData.location && !initialData.district) return 1;
      if (!initialData.farmingMode && !initialData.farming_mode) return 2;
      return 2;
    }
    return 1;
  });

  const [farmerName, setFarmerName] = useState(
    () => initialData?.farmerName || initialData?.farmer_name || ""
  );
  const [mobile, setMobile] = useState(
    () => initialMobile || initialData?.mobile || localStorage.getItem("agrinexa_mobile") || ""
  );

  // Normalization and real-time verification matching
  const verifiedParsed = parseIndianMobile(initialMobile || initialData?.mobile || "");
  const verifiedNational = verifiedParsed.isValid ? verifiedParsed.national10 : null;

  const currentParsed = parseIndianMobile(mobile);
  const isNumberVerified = Boolean(
    verifiedNational &&
    currentParsed.isValid &&
    currentParsed.national10 === verifiedNational
  );
  const [location, setLocation] = useState(
    () => initialData?.location || ""
  );
  const [locationData, setLocationData] = useState({
    district: initialData?.district || "",
    official_name: initialData?.district || "",
    state: initialData?.state || "Maharashtra",
    latitude: initialData?.latitude || null,
    longitude: initialData?.longitude || null,
    location: initialData?.location || "",
    source: initialData?.district ? "saved" : "none",
  });
  const [area, setArea] = useState(
    () => (initialData?.area ? initialData.area.toString() : "")
  );

  // Farming mode: null = not chosen, "plan_before_sowing", "already_sown"
  const [farmingMode, setFarmingMode] = useState(
    () => initialData?.farmingMode || initialData?.farming_mode || null
  );
  const [season, setSeason] = useState(
    () => initialData?.season || ""
  );
  const [crop, setCrop] = useState(
    () => initialData?.crop || ""
  );
  const [sowingDate, setSowingDate] = useState(
    () => initialData?.sowingDate || initialData?.sowing_date || new Date().toISOString().split("T")[0]
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (initialLanguage && initialLanguage !== currentLang) {
      setCurrentLang(initialLanguage);
    }
  }, [initialLanguage]);

  useEffect(() => {
    if (initialMobile && !mobile) setMobile(initialMobile);
  }, [initialMobile]);

  useEffect(() => {
    if (initialData) {
      if (initialData.farmerName || initialData.farmer_name) {
        setFarmerName(initialData.farmerName || initialData.farmer_name);
      }
      if (initialData.location) {
        setLocation(initialData.location);
      }
      if (initialData.area) {
        setArea(initialData.area.toString());
      }
      if (initialData.district) {
        setLocationData((prev) => ({
          ...prev,
          district: initialData.district,
          state: initialData.state || "Maharashtra",
          latitude: initialData.latitude || prev.latitude,
          longitude: initialData.longitude || prev.longitude,
          location: initialData.location || prev.location
        }));
      }
    }
  }, [initialData]);

  const handleSwitchLanguage = (newLang) => {
    setCurrentLang(newLang);
    localStorage.setItem("agrinexa_language", newLang);
    document.documentElement.lang = newLang;
    document.documentElement.setAttribute("data-lang", newLang);
    if (onLanguageChange) {
      onLanguageChange(newLang);
    }
  };

  const isPlanMode = farmingMode === "plan_before_sowing";
  const isAlreadySown = farmingMode === "already_sown";

  // ──────────────────────────────────────────────
  // STEP NAVIGATION
  // ──────────────────────────────────────────────
  const handleNextStep = () => {
    setErrorMsg("");
    if (step === 1) {
      if (!farmerName.trim()) {
        setErrorMsg(getTranslation(currentLang, "errEnterName"));
        return;
      }
      if (!currentParsed.isValid) {
        setErrorMsg(getTranslation(currentLang, "errValidMobile"));
        return;
      }
      if (verifiedNational && !isNumberVerified) {
        setErrorMsg(getTranslation(currentLang, "errMobileChangedReverify"));
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const activeLoc = locationData.district || locationData.location || location;
      if (!activeLoc.trim()) {
        setErrorMsg(getTranslation(currentLang, "errSelectLocation"));
        return;
      }
      const numArea = parseFloat(area);
      if (!area || isNaN(numArea) || numArea <= 0) {
        setErrorMsg(getTranslation(currentLang, "errValidArea"));
        return;
      }
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    setErrorMsg("");
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSetToday = () => setSowingDate(new Date().toISOString().split("T")[0]);

  const handleModeSelect = (mode) => {
    setFarmingMode(mode);
    setErrorMsg("");
    if (mode === "already_sown") {
      if (!season || season === "Not sure") setSeason("Kharif");
      if (!crop) setCrop("Soybean");
    } else {
      setSeason("");
      setCrop("");
    }
  };

  // ──────────────────────────────────────────────
  // SUBMIT
  // ──────────────────────────────────────────────
  const handleFinalSubmit = async () => {
    setErrorMsg("");

    if (!farmingMode) {
      setErrorMsg(getTranslation(currentLang, "errSelectMode"));
      return;
    }

    if (isAlreadySown) {
      if (!season) {
        setErrorMsg(getTranslation(currentLang, "errSelectSeason"));
        return;
      }
      if (!crop) {
        setErrorMsg(getTranslation(currentLang, "errSelectCrop"));
        return;
      }
      if (!sowingDate) {
        setErrorMsg(getTranslation(currentLang, "errSelectSowingDate"));
        return;
      }
    } else {
      if (!season) {
        setErrorMsg(getTranslation(currentLang, "errSelectSeasonOrNotSure"));
        return;
      }
    }

    try {
      setLoading(true);
      const chosenDistrict = locationData.district || (location ? location.split(",")[0].trim() : "Pune");
      const chosenState = locationData.state || "Maharashtra";
      const chosenLocStr = locationData.location || `${chosenDistrict}, ${chosenState}`;

      const normalizedMobile = normalizeToE164(mobile) || mobile.trim();

      const payload = {
        farmer_name: farmerName.trim(),
        mobile: normalizedMobile,
        location: chosenLocStr,
        district: chosenDistrict,
        state: chosenState,
        latitude: locationData.latitude || null,
        longitude: locationData.longitude || null,
        area: parseFloat(area),
        farming_mode: farmingMode,
        season: season || null,
        crop: isAlreadySown ? crop || null : null,
        sowing_date: isAlreadySown && sowingDate ? sowingDate : null,
        preferred_language: currentLang,
      };

      let farmerData = null;
      try {
        const response = await apiFetch("/api/farmers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (response.ok) farmerData = await response.json();
        else console.warn("Backend returned non-200, using local profile");
      } catch (netErr) {
        console.warn("Backend offline, using local profile:", netErr);
      }

      const fp = farmerData
        ? {
            id: farmerData.id,
            farmerName: farmerData.farmer_name,
            mobile: farmerData.mobile,
            location: farmerData.location,
            district: farmerData.district,
            state: farmerData.state,
            latitude: farmerData.latitude,
            longitude: farmerData.longitude,
            area: farmerData.area,
            farmingMode: farmerData.farming_mode || farmingMode,
            season: farmerData.season,
            crop: farmerData.crop,
            sowingDate: farmerData.sowing_date,
          }
        : {
            id: Date.now(),
            farmerName: payload.farmer_name,
            mobile: payload.mobile,
            location: payload.location,
            district: payload.district,
            state: payload.state,
            latitude: payload.latitude,
            longitude: payload.longitude,
            area: payload.area,
            farmingMode: payload.farming_mode,
            season: payload.season,
            crop: payload.crop,
            sowingDate: payload.sowing_date,
          };

      localStorage.setItem("agrinexa_farmer_id", fp.id.toString());
      localStorage.setItem("agrinexa_mobile", fp.mobile);
      onComplete(fp);
    } catch (err) {
      console.error("Submission failed:", err);
      setErrorMsg(getTranslation(currentLang, "errSavingProfile"));
    } finally {
      setLoading(false);
    }
  };

  // ──────────────────────────────────────────────
  // RENDER (ONE UNIFIED CONTAINER CARD)
  // ──────────────────────────────────────────────
  return (
    <div className="setup-page">
      <div className="setup-container">
        <div className="setup-card">

          {/* ── 1. Top Brand & Language Bar (Inside Unified Card) ── */}
          <div className="setup-card-top">
            <div className="setup-brand-block">
              <AgrinexaLogo height={46} alt={getTranslation(currentLang, "brandName")} />
              <div className="setup-brand-titles">
                <h1 className="setup-brand-name">{getTranslation(currentLang, "brandName")}</h1>
                <p className="setup-brand-tagline">{getTranslation(currentLang, "tagline")}</p>
              </div>
            </div>

            {/* Language Switcher Inside Card */}
            <div className="setup-lang-switch">
              {[
                { code: "mr", label: "मराठी" },
                { code: "hi", label: "हिन्दी" },
                { code: "en", label: "EN" },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`setup-lang-btn ${currentLang === l.code ? "active" : ""}`}
                  onClick={() => handleSwitchLanguage(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="setup-card-divider" />

          {/* ── 2. Page Heading & Subtitle (Inside Unified Card) ── */}
          <div className="setup-header">
            <h2 className="setup-title">{getTranslation(currentLang, "setupTitle")}</h2>
          </div>

          {/* ── 3. Three-Step Progress Indicator (Inside Unified Card) ── */}
          <div className="setup-stepper" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={3}>
            {/* Step 1 */}
            <button
              type="button"
              className={`setup-step-item ${step === 1 ? "active" : step > 1 ? "completed" : ""}`}
              onClick={() => setStep(1)}
            >
              <div className="setup-step-circle">{step > 1 ? "✓" : "1"}</div>
              <span className="setup-step-title">{getTranslation(currentLang, "stepFarmerProfile")}</span>
            </button>

            <div className="setup-stepper-line">
              <div
                className="setup-stepper-line-fill"
                style={{ width: step === 1 ? "0%" : step === 2 ? "50%" : "100%" }}
              />
            </div>

            {/* Step 2 */}
            <button
              type="button"
              className={`setup-step-item ${step === 2 ? "active" : step > 2 ? "completed" : ""}`}
              onClick={() => {
                if (farmerName && mobile) setStep(2);
              }}
            >
              <div className="setup-step-circle">{step > 2 ? "✓" : "2"}</div>
              <span className="setup-step-title">{getTranslation(currentLang, "stepFarmDetails")}</span>
            </button>

            <div className="setup-stepper-line">
              <div
                className="setup-stepper-line-fill"
                style={{ width: step <= 2 ? "0%" : "100%" }}
              />
            </div>

            {/* Step 3 */}
            <button
              type="button"
              className={`setup-step-item ${step === 3 ? "active" : ""}`}
              onClick={() => {
                if (farmerName && mobile && location && area) setStep(3);
              }}
            >
              <div className="setup-step-circle">3</div>
              <span className="setup-step-title">{getTranslation(currentLang, "stepCropSeason")}</span>
            </button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="setup-error-banner" role="alert">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ============================================================ */}
          {/* STEP 1: FARMER DETAILS */}
          {/* ============================================================ */}
          {step === 1 && (
            <div className="setup-form-panel">
              <div className="setup-field">
                <label className="setup-label">
                  <span>{getTranslation(currentLang, "farmerFullName")}</span>
                  <span className="setup-label-badge required">* {getTranslation(currentLang, "requiredBadge")}</span>
                </label>
                <div className="setup-input-wrap">
                  <span className="setup-input-icon">👤</span>
                  <input
                    type="text"
                    className="setup-input"
                    placeholder={getTranslation(currentLang, "farmerNamePlaceholder")}
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="setup-field">
                <label className="setup-label">
                  <span>{getTranslation(currentLang, "mobileNumber")}</span>
                  {isNumberVerified ? (
                    <span className="setup-label-badge verified">✓ {getTranslation(currentLang, "verifiedBadge")}</span>
                  ) : (
                    <span className={`setup-label-badge ${verifiedNational && currentParsed.isValid ? "unverified" : "required"}`}>
                      {verifiedNational && currentParsed.isValid
                        ? `⚠️ ${getTranslation(currentLang, "unverifiedBadge")}`
                        : `* 10 digits`}
                    </span>
                  )}
                </label>
                <div className="setup-input-wrap">
                  <span className="setup-input-icon">📱</span>
                  <input
                    type="tel"
                    className="setup-input"
                    placeholder="9876543210"
                    maxLength={16}
                    value={mobile}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^\d+\s-]/g, "");
                      setMobile(val);
                      setErrorMsg("");
                    }}
                  />
                  {verifiedNational && !isNumberVerified && currentParsed.isValid && onReverify && (
                    <button
                      type="button"
                      className="setup-reverify-btn"
                      onClick={() => onReverify(currentParsed.national10)}
                    >
                      {getTranslation(currentLang, "verifyViaOtp")}
                    </button>
                  )}
                </div>
                {verifiedNational && !isNumberVerified && currentParsed.isValid && (
                  <div className="setup-field-hint unverified-hint">
                    ⚠️ {getTranslation(currentLang, "errMobileChangedReverify")}
                  </div>
                )}
              </div>

              <div className="setup-actions">
                <div />
                <button
                  type="button"
                  className="setup-primary-btn"
                  onClick={handleNextStep}
                  disabled={!farmerName.trim() || !currentParsed.isValid || (Boolean(verifiedNational) && !isNumberVerified)}
                >
                  <span>{getTranslation(currentLang, "nextLandDetails")}</span>
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* STEP 2: FARM DETAILS (LOCATION & AREA) */}
          {/* ============================================================ */}
          {step === 2 && (
            <div className="setup-form-panel">
              <div className="setup-field">
                <label className="setup-label">
                  <span>{getTranslation(currentLang, "farmLocationTitle")}</span>
                  <span className="setup-label-badge required">* {getTranslation(currentLang, "requiredBadge")}</span>
                </label>
                <FarmLocationPicker
                  value={locationData}
                  onChange={(newLoc) => {
                    setLocationData(newLoc);
                    setLocation(newLoc.location || newLoc.district);
                  }}
                  language={currentLang}
                />
              </div>

              <div className="setup-field">
                <label className="setup-label">
                  <span>{getTranslation(currentLang, "farmAreaLabel")}</span>
                  <span className="setup-label-badge required">* {getTranslation(currentLang, "inAcres")}</span>
                </label>
                <div className="setup-input-wrap">
                  <span className="setup-input-icon">📐</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="setup-input"
                    placeholder={getTranslation(currentLang, "areaPlaceholder")}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  />
                </div>
              </div>

              <div className="setup-actions">
                <button type="button" className="setup-back-btn" onClick={handlePrevStep}>
                  {getTranslation(currentLang, "backBtn")}
                </button>
                <button type="button" className="setup-primary-btn" onClick={handleNextStep}>
                  <span>{getTranslation(currentLang, "nextCropDetails")}</span>
                </button>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* STEP 3: CROP AND WEATHER */}
          {/* ============================================================ */}
          {step === 3 && (
            <div className="setup-form-panel">
              {/* MODE SELECTOR */}
              {farmingMode === null && (
                <div className="setup-mode-selector">
                  <div className="setup-mode-header">
                    <span className="setup-mode-icon-big">🌾</span>
                    <h3 className="setup-mode-title">{getTranslation(currentLang, "farmingModeTitle")}</h3>
                  </div>

                  <div className="setup-mode-cards">
                    <button
                      type="button"
                      className="setup-mode-card plan-mode"
                      onClick={() => handleModeSelect("plan_before_sowing")}
                    >
                      <span className="setup-mode-card-icon">🌱</span>
                      <div className="setup-mode-card-body">
                        <span className="setup-mode-card-title">{getTranslation(currentLang, "planBeforeSowing")}</span>
                        <span className="setup-mode-card-desc">
                          {getTranslation(currentLang, "planBeforeSowingDesc")}
                        </span>
                        <span className="setup-mode-badge plan">
                          {getTranslation(currentLang, "cropOptionalBadge")}
                        </span>
                      </div>
                      <span className="setup-mode-card-arrow">→</span>
                    </button>

                    <button
                      type="button"
                      className="setup-mode-card sown-mode"
                      onClick={() => handleModeSelect("already_sown")}
                    >
                      <span className="setup-mode-card-icon">🌾</span>
                      <div className="setup-mode-card-body">
                        <span className="setup-mode-card-title">{getTranslation(currentLang, "alreadySown")}</span>
                        <span className="setup-mode-card-desc">
                          {getTranslation(currentLang, "alreadySownDesc")}
                        </span>
                        <span className="setup-mode-badge sown">
                          {getTranslation(currentLang, "fullAdvisoryBadge")}
                        </span>
                      </div>
                      <span className="setup-mode-card-arrow">→</span>
                    </button>
                  </div>

                  <div className="setup-actions" style={{ marginTop: "8px" }}>
                    <button type="button" className="setup-back-btn" onClick={handlePrevStep}>
                      {getTranslation(currentLang, "backBtn")}
                    </button>
                  </div>
                </div>
              )}

              {/* SEASON + CROP (mode chosen) */}
              {farmingMode !== null && (
                <>
                  {/* Mode banner */}
                  <div className={`setup-active-mode-banner ${isPlanMode ? "plan" : "sown"}`}>
                    <span className="setup-active-mode-emoji">{isPlanMode ? "🌱" : "🌾"}</span>
                    <div className="setup-active-mode-text">
                      <span className="setup-active-mode-label">
                        {isPlanMode
                          ? getTranslation(currentLang, "planBeforeSowing")
                          : getTranslation(currentLang, "alreadySown")}
                      </span>
                      {isPlanMode && (
                        <span className="setup-active-mode-note">
                          {getTranslation(currentLang, "cropOptionalBadge")}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="setup-mode-change-btn"
                      onClick={() => setFarmingMode(null)}
                    >
                      {getTranslation(currentLang, "changeMode")}
                    </button>
                  </div>

                  {/* Season */}
                  <div className="setup-field">
                    <label className="setup-label">
                      <span>{getTranslation(currentLang, "selectFarmingSeason")}</span>
                    </label>
                    <div className={`setup-seasons-grid ${isPlanMode ? "setup-seasons-grid-plan" : ""}`}>
                      {(isPlanMode ? [...SEASONS, NOT_SURE_SEASON] : SEASONS).map((s) => (
                        <div
                          key={s.id}
                          className={`setup-season-card ${season === s.id ? "selected" : ""} ${
                            s.id === "Not sure" ? "not-sure-card" : ""
                          }`}
                          onClick={() => setSeason(s.id)}
                        >
                          <span className="setup-season-icon">{s.icon}</span>
                          <span className="setup-season-name">{s.title[currentLang] || s.title.en}</span>
                          <span className="setup-season-desc">{s.desc[currentLang] || s.desc.en}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Crop — only for Already Sown mode */}
                  {isAlreadySown && (
                    <div className="setup-field">
                      <label className="setup-label">
                        <span>{getTranslation(currentLang, "selectCurrentCrop")}</span>
                        <span className="setup-label-badge required">
                          {crop ? crop : `* ${getTranslation(currentLang, "requiredBadge")}`}
                        </span>
                      </label>
                      <div className="setup-crops-grid">
                        {CROPS.map((c) => (
                          <div
                            key={c.id}
                            className={`setup-crop-pill ${crop === c.id ? "selected" : ""}`}
                            onClick={() => setCrop(c.id)}
                          >
                            <span className="setup-crop-icon"><CropIcon crop={c.id} size={26} /></span>
                            <div className="setup-crop-info">
                              <span className="setup-crop-title">{c.name[currentLang] || c.name.en}</span>
                              <span className="setup-crop-sub">{c.id}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sowing Date — only for Already Sown */}
                  {isAlreadySown && (
                    <div className="setup-field">
                      <label className="setup-label">
                        <span>{getTranslation(currentLang, "sowingDate")}</span>
                        <button
                          type="button"
                          onClick={handleSetToday}
                          className="setup-today-btn"
                        >
                          📅 {getTranslation(currentLang, "useToday")}
                        </button>
                      </label>
                      <div className="setup-input-wrap">
                        <span className="setup-input-icon">📅</span>
                        <input
                          type="date"
                          className="setup-input"
                          value={sowingDate}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={(e) => setSowingDate(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {/* Review Box */}
                  <div className="setup-review-box">
                    <div className="setup-review-item">
                      <span className="setup-review-label">{getTranslation(currentLang, "summaryFarmer")}</span>
                      <span className="setup-review-value">{farmerName || "—"}</span>
                    </div>
                    <div className="setup-review-item">
                      <span className="setup-review-label">{getTranslation(currentLang, "summaryLocationArea")}</span>
                      <span className="setup-review-value">
                        {location || "—"} ({area || "0"} {getTranslation(currentLang, "acresUnit")})
                      </span>
                    </div>
                    <div className="setup-review-item">
                      <span className="setup-review-label">{getTranslation(currentLang, "summaryMode")}</span>
                      <span className="setup-review-value">
                        {isPlanMode
                          ? `🌱 ${getTranslation(currentLang, "planBeforeSowing")}`
                          : `🌾 ${getTranslation(currentLang, "alreadySown")}`}
                      </span>
                    </div>
                    <div className="setup-review-item">
                      <span className="setup-review-label">{getTranslation(currentLang, "summarySeason")}</span>
                      <span className="setup-review-value">
                        {season === "Not sure"
                          ? `🤔 ${getTranslation(currentLang, "notSureSeasonVal")}`
                          : season || "—"}
                      </span>
                    </div>
                    {isAlreadySown ? (
                      <div className="setup-review-item">
                        <span className="setup-review-label">{getTranslation(currentLang, "summaryCrop")}</span>
                        <span className="setup-review-value">
                          {crop ? `🌱 ${crop}${sowingDate ? ` (${sowingDate})` : ""}` : "—"}
                        </span>
                      </div>
                    ) : (
                      <div className="setup-review-item">
                        <span className="setup-review-label">{getTranslation(currentLang, "summaryCrop")}</span>
                        <span className="setup-review-value">
                          🌱 {getTranslation(currentLang, "summaryCropToSelect")}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="setup-actions">
                    <button
                      type="button"
                      className="setup-back-btn"
                      onClick={() => setFarmingMode(null)}
                      disabled={loading}
                    >
                      {getTranslation(currentLang, "backBtn")}
                    </button>
                    <button
                      type="button"
                      className="setup-primary-btn"
                      onClick={handleFinalSubmit}
                      disabled={loading}
                    >
                      {loading ? (
                        <span>⏳ {getTranslation(currentLang, "registeringFarm")}</span>
                      ) : (
                        <span>
                          {isPlanMode
                            ? getTranslation(currentLang, "getRecommendationsBtn")
                            : getTranslation(currentLang, "startFarmBtn")}
                        </span>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
