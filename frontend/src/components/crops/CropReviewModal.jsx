import React, { useState, useEffect, useMemo } from "react";
import { getCropImageUrl, handleCropImageError } from "./cropImageMap";
import { getCropDescription, getCropCategory, getCropJourneyStages, getEstimatedDuration } from "./cropDescriptions";
import { CalendarIcon, CheckIcon, XIcon, AlertTriangleIcon, SparklesIcon, ChevronRightIcon } from "../common/Icons";
import { getCropDisplayName, getSeasonDisplayName, getStatusTagDisplayName } from "../../utils/agriculturalI18n";
import translations from "../../translations";
import { apiFetch } from "../../utils/apiConfig";

export default function CropReviewModal({
  cropData,
  district,
  season,
  farmerId,
  language = "en",
  onConfirmed,
  onClose
}) {
  const isMr = language === "mr";
  const isHi = language === "hi";
  const t = translations[language] || translations.en;

  const cropName = cropData?.Crop || cropData?.crop || "Crop";
  const finalScore = Number(cropData?.Final_Score ?? cropData?.final_score ?? cropData?.Suitability_Score ?? 80);
  const histScore = Number(cropData?.Historical_Score ?? cropData?.historical_score ?? 80);
  const soilScore = cropData?.Soil_Score !== undefined && cropData?.Soil_Score !== null
    ? Number(cropData.Soil_Score)
    : cropData?.soil_score !== undefined && cropData?.soil_score !== null
    ? Number(cropData.soil_score)
    : null;

  const cropCategory = getCropCategory(cropName, language);
  const cropDescription = getCropDescription(cropName, language);
  const estimatedDuration = getEstimatedDuration(cropName);

  const [loadingWindow, setLoadingWindow] = useState(true);
  const [sowingWindowData, setSowingWindowData] = useState(null);
  const [plannedSowingDate, setPlannedSowingDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const cropImage = getCropImageUrl(cropName);

  // Fetch Sowing Window from API
  useEffect(() => {
    let isMounted = true;
    const fetchWindow = async () => {
      try {
        setLoadingWindow(true);
        setErrorMsg("");
        const cleanDist = district ? district.split(",")[0].trim() : "Pune";
        const res = await apiFetch(
          `/api/crop-journey/sowing-window?crop=${encodeURIComponent(cropName)}&district=${encodeURIComponent(cleanDist)}&season=${encodeURIComponent(season || "Kharif")}`
        );
        if (!res.ok) throw new Error("Could not calculate sowing window");
        const data = await res.json();
        if (isMounted) {
          setSowingWindowData(data);
          if (data.suggested_start_date) {
            setPlannedSowingDate(data.suggested_start_date);
          } else {
            setPlannedSowingDate(new Date().toISOString().split("T")[0]);
          }
        }
      } catch (err) {
        console.error("Sowing window fetch error:", err);
        if (isMounted) {
          const today = new Date();
          const fallbackStart = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
          setPlannedSowingDate(fallbackStart);
        }
      } finally {
        if (isMounted) setLoadingWindow(false);
      }
    };

    fetchWindow();
    return () => { isMounted = false; };
  }, [cropName, district, season]);

  // Total growth duration
  const growthDuration = sowingWindowData?.growth_duration_days || estimatedDuration;

  // Format dates for display
  const formatDateReadable = (isoStr) => {
    if (!isoStr) return "—";
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return isoStr;
    }
  };

  // Check if planned date is within suggested window
  const isDateInWindow = useMemo(() => {
    if (!plannedSowingDate || !sowingWindowData?.suggested_start_date || !sowingWindowData?.suggested_end_date) {
      return null;
    }
    const planned = new Date(plannedSowingDate).getTime();
    const start = new Date(sowingWindowData.suggested_start_date).getTime();
    const end = new Date(sowingWindowData.suggested_end_date).getTime();
    return planned >= start && planned <= end;
  }, [plannedSowingDate, sowingWindowData]);

  // Calculate estimated harvest window from planned or suggested start
  const harvestWindow = useMemo(() => {
    const anchorDate = plannedSowingDate || sowingWindowData?.suggested_start_date;
    if (!anchorDate) return null;
    const d = new Date(anchorDate);
    if (isNaN(d.getTime())) return null;
    const harvestStart = new Date(d.getTime() + (growthDuration - 15) * 24 * 60 * 60 * 1000);
    const harvestEnd = new Date(d.getTime() + growthDuration * 24 * 60 * 60 * 1000);
    const mStart = harvestStart.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    const mEnd = harvestEnd.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    return mStart === mEnd ? mStart : `${mStart} – ${mEnd}`;
  }, [plannedSowingDate, sowingWindowData?.suggested_start_date, growthDuration]);

  // Parse structured weather condition cards
  const weatherCards = useMemo(() => {
    const rawPoints = sowingWindowData?.weather_conditions_to_monitor || [];
    let moisture = "";
    let temp = "";
    let rainfall = "";
    let warning = "";

    rawPoints.forEach((pt) => {
      const lower = pt.toLowerCase();
      if (lower.includes("soil moisture") || lower.includes("aerated") || lower.includes("holding capacity") || lower.includes("texture")) {
        moisture = pt.replace(/^soil moisture:\s*/i, "");
      } else if (lower.includes("temp") || lower.includes("°c")) {
        temp = pt.replace(/^optimum ambient temperature range:\s*/i, "");
      } else if (lower.includes("rain") || lower.includes("monsoon") || lower.includes("paleva") || lower.includes("mm")) {
        rainfall = pt;
      } else if (lower.includes("avoid") || lower.includes("cloudburst") || lower.includes("warning") || lower.includes("rotting") || lower.includes("waterlogging")) {
        warning = pt;
      }
    });

    return [
      {
        icon: "💧",
        title: isMr ? "मातीतील ओलावा आवश्यकता" : isHi ? "मिट्टी की नमी आवश्यकता" : "Soil Moisture Requirement",
        desc: moisture || (isMr ? "चांगला वाफसा व मध्यम ते काळी निचरा होणारी जमीन." : isHi ? "उत्तम वापसा व जल निकासी वाली दोमट मिट्टी।" : "Adequately aerated, well-drained fertile soil with good water retention.")
      },
      {
        icon: "🌡️",
        title: isMr ? "अनुकूल तापमान मर्यादा" : isHi ? "अनुकूल तापमान सीमा" : "Optimal Temperature Range",
        desc: temp || (isMr ? "२२°C ते ३२°C दरम्यान सक्रिय वाढीसाठी योग्य." : isHi ? "22°C से 32°C सक्रिय वानस्पतिक वृद्धि हेतु।" : "22°C - 34°C optimal range during emergence and vegetative growth.")
      },
      {
        icon: "🌧️",
        title: isMr ? "पेरणीपूर्व पाऊस ट्रिगर" : isHi ? "बुवाई पूर्व वर्षा ट्रिगर" : "Pre-Sowing Rainfall Trigger",
        desc: rainfall || (isMr ? "बियाणे खोल ओलाव्यात जाण्यासाठी किमान ५०-६० मिमी पावसाची प्रतीक्षा करा." : isHi ? "गहरी नमी सुनिश्चित करने हेतु कम से कम 50-60 मिमी बारिश का इंतजार करें।" : "Wait for at least 50-65mm cumulative pre-sowing rainfall to ensure deep root-zone wetting.")
      },
      {
        icon: "⚠️",
        title: isMr ? "महत्त्वाची हवामान सूचना" : isHi ? "महत्वपूर्ण मौसम चेतावनी" : "Important Weather Risk Warning",
        desc: warning || (isMr ? "मुसळधार पाऊस किंवा वादळाच्या आधी लगेच पेरणी करू नका." : isHi ? "भारी बारिश या आंधी के ठीक पहले बुवाई से बचें।" : "Avoid sowing immediately before an intense cloudburst forecast to prevent soil capping and seed rotting.")
      }
    ];
  }, [sowingWindowData?.weather_conditions_to_monitor, isMr, isHi]);

  // Generate dynamic 7-stage farming journey preview with calculated dates
  const timelineStages = useMemo(() => {
    return getCropJourneyStages(cropName, growthDuration, plannedSowingDate, language);
  }, [cropName, growthDuration, plannedSowingDate, language]);

  // Confirm Journey Handler
  const handleConfirm = async () => {
    if (!plannedSowingDate) {
      setErrorMsg(
        isMr
          ? "कृपया अंदाजित पेरणी तारीख निवडा."
          : isHi
          ? "कृपया नियोजित बुवाई की तारीख चुनें।"
          : "Please select a planned sowing date."
      );
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");

      const payload = {
        farmer_id: farmerId,
        crop_name: cropName,
        farming_mode: "plan_before_sowing",
        sowing_date: plannedSowingDate,
        plot_name: "Main Farm Plot",
        sowing_window_start: sowingWindowData?.suggested_start_date || null,
        sowing_window_end: sowingWindowData?.suggested_end_date || null
      };

      const res = await apiFetch("/api/crop-journey/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to confirm crop journey");
      const confirmedJourney = await res.json();

      onConfirmed?.(confirmedJourney);
      onClose?.();
    } catch (err) {
      console.error("Confirmation error:", err);
      setErrorMsg(
        isMr
          ? "पीक निश्चित करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा."
          : isHi
          ? "फसल की पुष्टि करने में त्रुटि आई।"
          : "Failed to confirm crop. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="crop-details-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="crop-details-modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-details-hero-title"
      >
        {/* ================================================================ */}
        {/* SECTION A: BEAUTIFUL CROP HEADER */}
        {/* ================================================================ */}
        <div className="cdm-hero-header">
          <img
            src={cropImage}
            alt={cropName}
            className="cdm-hero-image"
            onError={handleCropImageError}
          />
          <div className="cdm-hero-overlay" />

          {/* Close button */}
          <button
            type="button"
            className="cdm-close-circle-btn"
            onClick={onClose}
            aria-label={t.cancel || "Close"}
          >
            <XIcon size={20} />
          </button>

          {/* Hero Content */}
          <div className="cdm-hero-content">
            <div className="cdm-hero-tag">
              <SparklesIcon size={14} />
              <span>{isMr ? "AI कृषी पीक शिफारस" : isHi ? "AI कृषि फसल सिफारिश" : "AI Agronomic Recommendation"}</span>
            </div>

            <h1 id="crop-details-hero-title" className="cdm-hero-title">
              {getCropDisplayName(cropName, language)}
            </h1>

            <p className="cdm-hero-desc">
              {cropDescription}
            </p>

            <div className="cdm-hero-badges-row">
              <span className="cdm-badge location">
                📍 {district || "Pune, Maharashtra"}
              </span>
              <span className="cdm-badge season">
                ☀️ {getSeasonDisplayName(season || "Kharif", language)}
              </span>
              <span className="cdm-badge score">
                ⭐ {finalScore.toFixed(2)}% {isMr ? "तुलनात्मक उपयुक्तता" : isHi ? "तुलनात्मक उपयुक्तता" : "Suitability Score"}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="cdm-scrollable-body">
          {errorMsg && (
            <div className="cdm-error-alert" role="alert">
              <AlertTriangleIcon size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ================================================================ */}
          {/* SECTION B: WHY THIS CROP WAS RECOMMENDED */}
          {/* ================================================================ */}
          <section className="cdm-section">
            <div className="cdm-section-header">
              <div className="cdm-section-title-wrap">
                <span className="cdm-section-icon">💡</span>
                <h2 className="cdm-section-title">
                  {isMr ? "या पिकाची शिफारस का करण्यात आली?" : isHi ? "यह फसल क्यों सुझाई गई?" : "Why We Recommend This Crop"}
                </h2>
              </div>
              <span className="cdm-section-subtitle">
                {isMr ? "तुमच्या जिल्ह्याच्या ऐतिहासिक नोंदी आणि मातीनुसार मूल्यमापन" : isHi ? "आपके जिले के ऐतिहासिक रिकॉर्ड और मिट्टी का विश्लेषण" : "Evaluated using district yield history and soil nutrient compatibility."}
              </span>
            </div>

            <div className="cdm-why-cards-grid">
              {/* Card 1: District Yield Match */}
              <div className="cdm-metric-card">
                <div className="cdm-metric-top">
                  <span className="cdm-metric-icon">🌾</span>
                  <span className="cdm-metric-tag">{isMr ? "ऐतिहासिक नोंदी" : isHi ? "ऐतिहासिक रिकॉर्ड" : "Multi-Year Data"}</span>
                </div>
                <div className="cdm-metric-main">
                  <span className="cdm-metric-val">{histScore.toFixed(2)}%</span>
                  <span className="cdm-metric-label">
                    {isMr ? "जिल्हा उत्पादन जुळणी" : isHi ? "जिला उपज मिलान" : "District Yield Match"}
                  </span>
                </div>
                <p className="cdm-metric-desc">
                  {isMr
                    ? `${district || "स्थानिक भागात"} मागील हंगामात या पिकाची उत्पादन स्थिरता आणि यशस्वी नोंद.`
                    : isHi
                    ? `${district || "स्थानीय क्षेत्र"} में पिछले वर्षों में इस फसल की पैदावार व उत्पादन रिकॉर्ड।`
                    : `Evaluated against multi-year agricultural production and harvest yield records for ${district || "your district"}.`}
                </p>
              </div>

              {/* Card 2: Soil Nutrient Compatibility */}
              <div className="cdm-metric-card">
                <div className="cdm-metric-top">
                  <span className="cdm-metric-icon">🧪</span>
                  <span className="cdm-metric-tag soil">{isMr ? "माती चाचणी" : isHi ? "मिट्टी जांच" : "Soil Health"}</span>
                </div>
                <div className="cdm-metric-main">
                  <span className="cdm-metric-val">{soilScore !== null ? `${soilScore.toFixed(2)}%` : getStatusTagDisplayName("Good", language)}</span>
                  <span className="cdm-metric-label">
                    {isMr ? "माती पोषक अनुकूलता" : isHi ? "मिट्टी पोषक अनुकूलता" : "Soil Compatibility"}
                  </span>
                </div>
                <p className="cdm-metric-desc">
                  {isMr
                    ? "जमिनीतील नत्र (N), स्फुरद (P), पालाश (K) आणि सामू (pH) या पिकासाठी अत्यंत अनुकूल आहे."
                    : isHi
                    ? "मिट्टी के नाइट्रोजन (N), फॉस्फोरस (P), पोटाश (K) और pH मान इस फसल के लिए अनुकूल हैं।"
                    : "Matches regional Nitrogen, Phosphorus, Potassium (NPK) and pH requirements for vigorous root development."}
                </p>
              </div>

              {/* Card 3: Growing Duration */}
              <div className="cdm-metric-card">
                <div className="cdm-metric-top">
                  <span className="cdm-metric-icon">⏳</span>
                  <span className="cdm-metric-tag duration">{isMr ? "वाढ चक्र" : isHi ? "फसल चक्र" : "Lifecycle"}</span>
                </div>
                <div className="cdm-metric-main">
                  <span className="cdm-metric-val">{growthDuration} {isMr ? "दिवस" : isHi ? "दिन" : "Days"}</span>
                  <span className="cdm-metric-label">
                    {isMr ? "एकूण पीक कालावधी" : isHi ? "कुल फसल अवधि" : "Growing Duration"}
                  </span>
                </div>
                <p className="cdm-metric-desc">
                  {isMr
                    ? "बियाणे पेरणीपासून परिपक्वता आणि काढणीपर्यंत लागणारा अंदाजित कालावधी."
                    : isHi
                    ? "बुवाई से लेकर पूरी परिपक्वता और कटाई तक लगने वाला अनुमानित समय।"
                    : "Estimated lifecycle duration from initial sowing to physiological maturity and dry-down harvest."}
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================ */}
          {/* SECTION C: WEATHER AND SUGGESTED SOWING WINDOW */}
          {/* ================================================================ */}
          <section className="cdm-section">
            <div className="cdm-section-header">
              <div className="cdm-section-title-wrap">
                <span className="cdm-section-icon">🗓️</span>
                <h2 className="cdm-section-title">
                  {isMr ? "हवामान व शिफारस केलेली पेरणी खिडकी" : isHi ? "मौसम व अनुशंसित बुवाई अवधि" : "Weather & Suggested Sowing Window"}
                </h2>
              </div>
            </div>

            {loadingWindow ? (
              <div className="cdm-loading-card">
                <div className="cdm-spinner" />
                <span className="cdm-loading-text">
                  {isMr ? "हवामान व कृषी कॅलेंडरचे विश्लेषण करत आहे..." : isHi ? "मौसम व क्षेत्रीय कृषि कैलेंडर का विश्लेषण हो रहा है..." : "Analyzing regional agro-climatic calendar and rainfall patterns..."}
                </span>
              </div>
            ) : (
              <div className="cdm-sowing-calendar-card">
                {/* Period Pill & Cycle Badge */}
                <div className="cdm-sc-top-bar">
                  <div className="cdm-sc-period-pill">
                    <CalendarIcon size={16} />
                    <span>{sowingWindowData?.preferred_period || "Optimal Regional Sowing Window"}</span>
                  </div>
                  <span className="cdm-sc-cycle-badge">
                    {growthDuration} {isMr ? "दिवसांचे एकूण चक्र" : isHi ? "दिन का कुल चक्र" : "Days Total Cycle"}
                  </span>
                </div>

                {/* Sowing Dates Range Row */}
                <div className="cdm-sc-dates-grid">
                  <div className="cdm-sc-date-block start">
                    <span className="cdm-sc-date-label">
                      {isMr ? "शिफारस केलेली सुरुवाती तारीख" : isHi ? "सुझाई गई शुरुआती तारीख" : "Recommended Start Date"}
                    </span>
                    <strong className="cdm-sc-date-value">
                      {formatDateReadable(sowingWindowData?.suggested_start_date)}
                    </strong>
                    <span className="cdm-sc-date-sub">
                      {isMr ? "पावसाच्या आगमनानंतर" : isHi ? "मानसून आगमन उपरांत" : "Post-monsoon onset"}
                    </span>
                  </div>

                  <div className="cdm-sc-connector">
                    <span className="cdm-sc-arrow">⟶</span>
                  </div>

                  <div className="cdm-sc-date-block end">
                    <span className="cdm-sc-date-label">
                      {isMr ? "शिफारस केलेली अंतिम तारीख" : isHi ? "सुझाई गई अंतिम तारीख" : "Recommended End Date"}
                    </span>
                    <strong className="cdm-sc-date-value">
                      {formatDateReadable(sowingWindowData?.suggested_end_date)}
                    </strong>
                    <span className="cdm-sc-date-sub">
                      {isMr ? "उशिराची पेरणी मर्यादा" : isHi ? "विलंबित बुवाई सीमा" : "Safe sowing cutoff"}
                    </span>
                  </div>
                </div>

                {/* Harvest Window Milestone */}
                {harvestWindow && (
                  <div className="cdm-harvest-milestone-bar">
                    <span className="cdm-harvest-label">
                      🌾 {isMr ? "अंदाजित काढणी कालावधी:" : isHi ? "अनुमानित कटाई अवधि:" : "Estimated Harvest Window:"}
                    </span>
                    <strong className="cdm-harvest-val">{harvestWindow}</strong>
                  </div>
                )}

                {/* Clarity Notice */}
                <div className="cdm-sc-distinction-notice">
                  <span>
                    ℹ️ <strong>{isMr ? "टीप:" : isHi ? "सूचना:" : "Notice:"}</strong>{" "}
                    {isMr
                      ? "ही प्रादेशिक शिफारस केलेली खिडकी आहे. तुम्ही खाली तुमची प्रत्यक्ष नियोजित तारीख निवडू शकता."
                      : isHi
                      ? "यह क्षेत्रीय अनुशंसित अवधि है। आप नीचे अपनी वास्तविक नियोजित बुवाई तारीख चुन सकते हैं।"
                      : "This is the agro-climatic recommended planting window. You can select your actual planned sowing date below without constraint."}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* ================================================================ */}
          {/* SECTION D: WEATHER CONDITIONS TO MONITOR BEFORE SOWING */}
          {/* ================================================================ */}
          <section className="cdm-section">
            <div className="cdm-section-header">
              <div className="cdm-section-title-wrap">
                <span className="cdm-section-icon">🌦️</span>
                <h2 className="cdm-section-title">
                  {isMr ? "पेरणीपूर्वी हे हवामान घटक तपासा" : isHi ? "बुवाई से पहले इन मौसम कारकों पर ध्यान दें" : "Weather Conditions to Monitor Before Sowing"}
                </h2>
              </div>
              <span className="cdm-section-subtitle">
                {isMr ? "पेरणी यशस्वी होण्यासाठी खालील घटकांची खात्री करा" : isHi ? "सफल बुवाई हेतु इन पर्यावरणीय परिस्थितियों की जांच करें" : "Ensure local weather triggers match these parameters before placing seeds."}
              </span>
            </div>

            <div className="cdm-weather-cards-grid">
              {weatherCards.map((wc, idx) => (
                <div key={idx} className={`cdm-weather-card ${idx === 3 ? "warning-card" : ""}`}>
                  <div className="cdm-wc-header">
                    <span className="cdm-wc-icon">{wc.icon}</span>
                    <h3 className="cdm-wc-title">{wc.title}</h3>
                  </div>
                  <p className="cdm-wc-desc">{wc.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================================================================ */}
          {/* SECTION E: PLANNED SOWING DATE SELECTION */}
          {/* ================================================================ */}
          <section className="cdm-section">
            <div className="cdm-section-header">
              <div className="cdm-section-title-wrap">
                <span className="cdm-section-icon">📅</span>
                <h2 className="cdm-section-title">
                  {isMr ? "तुम्ही कधी पेरणीचे नियोजन करत आहात?" : isHi ? "आप कब बुवाई की योजना बना रहे हैं?" : "When do you plan to sow?"}
                </h2>
              </div>
              <span className="cdm-section-subtitle">
                {isMr ? "तुमच्या निवडलेल्या तारखेनुसार संपूर्ण कृषी दिनदर्शिका तयार केली जाईल." : isHi ? "आपकी चुनी गई तारीख के अनुसार पूरी कार्य योजना तैयार की जाएगी।" : "Agrinexa will calibrate your day-by-day task schedule from this confirmed date."}
              </span>
            </div>

            <div className="cdm-date-picker-card">
              <div className="cdm-dp-controls-row">
                {/* Date Input */}
                <div className="cdm-date-input-wrap">
                  <CalendarIcon size={20} className="cdm-date-input-icon" />
                  <input
                    type="date"
                    id="planned-sowing-date-input"
                    className="cdm-date-native-input"
                    value={plannedSowingDate}
                    onChange={(e) => setPlannedSowingDate(e.target.value)}
                    aria-label="Planned Sowing Date"
                  />
                </div>

                {/* "Use Suggested Date" Button */}
                {sowingWindowData?.suggested_start_date && (
                  <button
                    type="button"
                    className="cdm-use-suggested-btn"
                    onClick={() => setPlannedSowingDate(sowingWindowData.suggested_start_date)}
                  >
                    <span>✨ {isMr ? "सुचवलेली तारीख वापरा" : isHi ? "सुझाई गई तारीख चुनें" : "Use Suggested Date"}</span>
                    <span className="cdm-usd-date">
                      ({formatDateReadable(sowingWindowData.suggested_start_date)})
                    </span>
                  </button>
                )}
              </div>

              {/* Real-time date status feedback badge */}
              {isDateInWindow !== null && (
                <div className={`cdm-date-status-pill ${isDateInWindow ? "optimal" : "custom"}`}>
                  {isDateInWindow ? (
                    <>
                      <span>✓</span>
                      <span>
                        {isMr ? "तारीख शिफारस केलेल्या सर्वोत्तम खिडकीत आहे." : isHi ? "तारीख अनुशंसित सर्वोत्तम अवधि के भीतर है।" : "Date is within the optimal recommended planting window."}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>⚠️</span>
                      <span>
                        {isMr ? "ही तारीख नेहमीच्या खिडकीबाहेर आहे. सल्लागार वेळापत्रक तुमच्या तारखेनुसार जुळवून घेईल." : isHi ? "यह तारीख मानक अवधि से भिन्न है। योजना आपकी चुनी तारीख पर कैलिब्रेट होगी।" : "Custom date is outside the standard window. Your advisory will still calibrate to your selected date."}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ================================================================ */}
          {/* SECTION F: PLANNED FARMING JOURNEY TIMELINE PREVIEW */}
          {/* ================================================================ */}
          <section className="cdm-section" style={{ paddingBottom: "30px" }}>
            <div className="cdm-section-header">
              <div className="cdm-section-title-wrap">
                <span className="cdm-section-icon">🌱</span>
                <h2 className="cdm-section-title">
                  {isMr ? "हंगामादरम्यान तुम्ही काय कराल" : isHi ? "फसल मौसम के दौरान आप क्या करेंगे" : "What you will do during the growing season"}
                </h2>
              </div>
            </div>

            {/* Redesigned Vertical Timeline */}
            <div className="cdm-vertical-timeline">
              <div className="cdm-timeline-track-line" />

              {timelineStages.map((stg) => (
                <div key={stg.num} className="cdm-timeline-node">
                  {/* Circular Step Marker */}
                  <div className="cdm-node-marker">
                    <span className="cdm-node-num">{stg.num}</span>
                  </div>

                  {/* Stage Card */}
                  <div className="cdm-node-card">
                    <div className="cdm-node-header">
                      <h3 className="cdm-node-title">{stg.name}</h3>
                      <div className="cdm-node-timing-badges">
                        <span className="cdm-timing-days">{stg.daysRange}</span>
                        {stg.dateRange && (
                          <span className="cdm-timing-date">📅 {stg.dateRange}</span>
                        )}
                      </div>
                    </div>

                    <p className="cdm-node-summary">{stg.summary}</p>

                    {stg.weatherTip && (
                      <div className="cdm-node-tip">
                        <span className="cdm-tip-icon">💡</span>
                        <span className="cdm-tip-text">
                          <strong>{isMr ? "हवामान टीप:" : isHi ? "मौसम सुझाव:" : "Weather Tip:"}</strong> {stg.weatherTip}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* ================================================================ */}
        {/* SECTION 3: BOTTOM ACTION BAR — VERY IMPORTANT */}
        {/* ================================================================ */}
        <div className="cdm-sticky-action-bar">
          <button
            type="button"
            className="cdm-action-btn-cancel"
            onClick={onClose}
            disabled={submitting}
          >
            {isMr ? "रद्द करा" : isHi ? "रद्द करें" : "Cancel"}
          </button>

          <button
            type="button"
            className="cdm-action-btn-confirm"
            onClick={handleConfirm}
            disabled={submitting || loadingWindow}
          >
            {submitting ? (
              <span>⏳ {isMr ? "पीक निश्चित करत आहे..." : isHi ? "फसल पुष्टि हो रही है..." : "Confirming Crop..."}</span>
            ) : (
              <>
                <CheckIcon size={20} />
                <span>
                  {isMr ? "पीक निश्चित करा व डॅशबोर्डला जोडा" : isHi ? "फसल की पुष्टि करें व डैशबोर्ड में जोड़ें" : "Confirm Crop & Add to Dashboard"}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
