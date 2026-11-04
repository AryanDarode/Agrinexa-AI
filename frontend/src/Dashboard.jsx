import React, { useEffect, useState, useCallback } from "react";
import TopNav from "./components/navigation/TopNav";
import BottomNav from "./components/navigation/BottomNav";
import WeatherHero from "./components/dashboard/WeatherHero";
import FarmActionHero from "./components/dashboard/FarmActionHero";
import CropStageCard from "./components/dashboard/CropStageCard";
import SoilCard from "./components/dashboard/SoilCard";
import FertilizerCard from "./components/dashboard/FertilizerCard";
import PestCard from "./components/dashboard/PestCard";
import YieldCard from "./components/dashboard/YieldCard";
import CropsView from "./components/crops/CropsView";
import FarmHistoryView from "./components/history/FarmHistoryView";
import AlertsView from "./components/alerts/AlertsView";
import ProfileView from "./components/profile/ProfileView";
import AIAssistant from "./AIAssistant";
import Button from "./components/common/Button";
import { XIcon, LeafIcon, CalendarIcon } from "./components/common/Icons";
import CropJourneyCard from "./components/dashboard/CropJourneyCard";
import EmptyJourneyCard from "./components/dashboard/EmptyJourneyCard";
import FullJourneyModal from "./components/crops/FullJourneyModal";
import CropReviewModal from "./components/crops/CropReviewModal";
import translations from "./translations";
import { getCropDisplayName } from "./utils/agriculturalI18n";
import { apiFetch } from "./utils/apiConfig";

export default function Dashboard({
  farmerDetails: initialFarmerDetails,
  language = "en",
  onLanguageChange,
  onSignOut
}) {
  const [farmerDetails, setFarmerDetails] = useState(initialFarmerDetails);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAIOpen, setIsAIOpen] = useState(false);
  const t = translations[language] || translations.en;

  // Active Crop Journey states
  const [activeJourneys, setActiveJourneys] = useState([]);
  const [loadingJourneys, setLoadingJourneys] = useState(true);
  const [selectedJourneyModal, setSelectedJourneyModal] = useState(null);

  // Pending crop plan from Next Crop Advisor
  const [pendingPlanCrop, setPendingPlanCrop] = useState(null); // { cropName, season }


  // Sync initialFarmerDetails if changed
  useEffect(() => {
    if (initialFarmerDetails) {
      setFarmerDetails(initialFarmerDetails);
    }
  }, [initialFarmerDetails]);

  // ==========================================
  // TELEMETRY STATES
  // ==========================================
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherError, setWeatherError] = useState("");

  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);
  const [calendarGuidance, setCalendarGuidance] = useState(null);
  const [scoreDisclaimer, setScoreDisclaimer] = useState(null);
  const [targetSeason, setTargetSeason] = useState(null);

  const [soilProfile, setSoilProfile] = useState(null);
  const [loadingSoil, setLoadingSoil] = useState(true);

  const [cropStage, setCropStage] = useState(null);
  const [loadingCropStage, setLoadingCropStage] = useState(true);

  const [yieldData, setYieldData] = useState(null);
  const [loadingYield, setLoadingYield] = useState(false);

  const [irrigationData, setIrrigationData] = useState(null);
  const [loadingIrrigation, setLoadingIrrigation] = useState(false);

  const [pestData, setPestData] = useState(null);
  const [loadingPest, setLoadingPest] = useState(false);

  const [fertilizerData, setFertilizerData] = useState(null);
  const [loadingFertilizer, setLoadingFertilizer] = useState(false);

  const [farmRecords, setFarmRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  // Transition to Sown Modal State
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [transitionCrop, setTransitionCrop] = useState("");
  const [transitionSowingDate, setTransitionSowingDate] = useState("");
  const [transitionSaving, setTransitionSaving] = useState(false);
  const [transitionError, setTransitionError] = useState("");

  const isPlanMode = farmerDetails?.farmingMode === "plan_before_sowing";

  // ==========================================
  // FETCH ACTIVE CROP JOURNEYS
  // ==========================================
  const fetchJourneys = useCallback(async () => {
    if (!farmerDetails?.id) return;
    try {
      setLoadingJourneys(true);
      const district = farmerDetails?.district || (farmerDetails?.location ? farmerDetails.location.split(",")[0].trim() : "Pune");
      const res = await apiFetch(`/api/crop-journey/active?farmer_id=${farmerDetails.id}&district=${encodeURIComponent(district)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          setActiveJourneys(data);
        } else if (farmerDetails?.crop && farmerDetails?.sowingDate) {
          // Auto-initialize journey for returning farmers with existing crop & sowing date
          try {
            const initRes = await apiFetch("/api/crop-journey/confirm", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                farmer_id: farmerDetails.id,
                crop_name: farmerDetails.crop,
                farming_mode: farmerDetails.farmingMode || "already_sown",
                sowing_date: farmerDetails.sowingDate,
                plot_name: "Main Farm Plot"
              })
            });
            if (initRes.ok) {
              const initData = await initRes.json();
              setActiveJourneys([initData]);
            }
          } catch (initErr) {
            console.warn("Auto-journey init notice:", initErr);
          }
        } else {
          setActiveJourneys([]);
        }
      }
    } catch (err) {
      console.error("Failed to load active journeys:", err);
    } finally {
      setLoadingJourneys(false);
    }
  }, [farmerDetails?.id, farmerDetails?.district, farmerDetails?.location, farmerDetails?.crop, farmerDetails?.sowingDate, farmerDetails?.farmingMode]);

  useEffect(() => {
    fetchJourneys();
  }, [fetchJourneys]);

  // ==========================================
  // FETCH WEATHER
  // ==========================================
  const fetchWeather = useCallback(async () => {
    const lat = farmerDetails?.latitude;
    const lon = farmerDetails?.longitude;
    const district = farmerDetails?.district || (farmerDetails?.location ? farmerDetails.location.split(",")[0].trim() : "Pune");

    try {
      setLoadingWeather(true);
      setWeatherError("");

      let weatherUrl = "";
      if (lat != null && lon != null) {
        weatherUrl = `/api/weather?lat=${lat}&lon=${lon}`;
      } else {
        weatherUrl = `/api/weather?city=${encodeURIComponent(district)}`;
      }

      const res = await apiFetch(weatherUrl);
      if (!res.ok) throw new Error("Weather request failed");
      const data = await res.json();
      setWeather(data);
    } catch (err) {
      console.error("Weather error:", err);
      setWeatherError(err.message || "Failed to load weather");
      setWeather(null);
    } finally {
      setLoadingWeather(false);
    }
  }, [farmerDetails?.latitude, farmerDetails?.longitude, farmerDetails?.district, farmerDetails?.location]);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // ==========================================
  // FETCH SOIL PROFILE
  // ==========================================
  useEffect(() => {
    const fetchSoil = async () => {
      const district = farmerDetails?.district || (farmerDetails?.location ? farmerDetails.location.split(",")[0].trim() : "Pune");
      try {
        setLoadingSoil(true);
        const res = await apiFetch(`/api/soil-profile?district=${encodeURIComponent(district)}`);
        if (!res.ok) throw new Error("Soil profile request failed");
        const data = await res.json();
        setSoilProfile(data?.Soil_Profile || data);
      } catch (err) {
        console.error("Soil error:", err);
        setSoilProfile(null);
      } finally {
        setLoadingSoil(false);
      }
    };
    fetchSoil();
  }, [farmerDetails?.district, farmerDetails?.location]);

  // ==========================================
  // FETCH CROP RECOMMENDATIONS
  // ==========================================
  useEffect(() => {
    const fetchRecs = async () => {
      const district = farmerDetails?.district || (farmerDetails?.location ? farmerDetails.location.split(",")[0].trim() : "Pune");
      const season = farmerDetails?.season || "Kharif";
      try {
        setLoadingRecommendations(true);
        const res = await apiFetch(
          `/api/recommend-crops?district=${encodeURIComponent(district)}&season=${encodeURIComponent(season)}`
        );
        if (!res.ok) throw new Error("Crop recommendations request failed");
        const data = await res.json();
        setRecommendations(data?.Recommendations || data?.recommendations || []);
        setCalendarGuidance(data?.Calendar_Guidance || null);
        setScoreDisclaimer(data?.Score_Disclaimer || null);
        setTargetSeason(data?.Season || season);
      } catch (err) {
        console.error("Recommendations error:", err);
        setRecommendations([]);
      } finally {
        setLoadingRecommendations(false);
      }
    };
    fetchRecs();
  }, [farmerDetails?.district, farmerDetails?.location, farmerDetails?.season]);

  // ==========================================
  // FETCH CROP STAGE
  // ==========================================
  useEffect(() => {
    const fetchCropStage = async () => {
      if (!farmerDetails?.crop || !farmerDetails?.sowingDate || isPlanMode) {
        setCropStage(null);
        setLoadingCropStage(false);
        return;
      }
      try {
        setLoadingCropStage(true);
        const sowing = new Date(farmerDetails.sowingDate);
        const today = new Date();
        const diffTime = today.getTime() - sowing.getTime();
        const ageDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

        const res = await apiFetch(
          `/api/crop-stage?crop=${encodeURIComponent(farmerDetails.crop)}&crop_age_days=${ageDays}`
        );
        if (!res.ok) throw new Error("Crop stage request failed");
        const data = await res.json();
        setCropStage(data.Status === "Success" ? data : null);
      } catch (err) {
        console.error("Crop stage error:", err);
        setCropStage(null);
      } finally {
        setLoadingCropStage(false);
      }
    };
    fetchCropStage();
  }, [farmerDetails?.crop, farmerDetails?.sowingDate, isPlanMode]);

  // ==========================================
  // FETCH FERTILIZER ADVISORY
  // ==========================================
  useEffect(() => {
    const fetchFertilizer = async () => {
      if (!farmerDetails?.crop || !soilProfile) {
        setFertilizerData(null);
        return;
      }
      try {
        setLoadingFertilizer(true);
        const params = new URLSearchParams({
          crop: farmerDetails.crop,
          nitrogen: soilProfile.Nitrogen || 250,
          phosphorus: soilProfile.Phosphorus || 20,
          potassium: soilProfile.Potassium || 180,
          ph: soilProfile.pH || 7.0
        });

        const res = await apiFetch(`/api/recommend-fertilizer?${params.toString()}`);
        if (!res.ok) throw new Error("Fertilizer request failed");
        const data = await res.json();
        setFertilizerData(data);
      } catch (err) {
        console.error("Fertilizer error:", err);
        setFertilizerData(null);
      } finally {
        setLoadingFertilizer(false);
      }
    };
    fetchFertilizer();
  }, [farmerDetails?.crop, soilProfile]);

  // ==========================================
  // FETCH IRRIGATION & PEST DATA
  // ==========================================
  useEffect(() => {
    const fetchAdvisories = async () => {
      if (!farmerDetails?.crop || !weather) return;

      // Irrigation
      try {
        setLoadingIrrigation(true);
        const params = new URLSearchParams({
          crop: farmerDetails.crop,
          crop_stage: cropStage?.Crop_Stage || "Vegetative",
          rainfall: weather.Rainfall_mm || 0,
          temperature: weather.Temperature_C || 28,
          humidity: weather["Humidity_%"] || weather.Humidity || 60
        });
        const res = await apiFetch(`/api/irrigation?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setIrrigationData(data);
        }
      } catch (e) {
        console.error("Irrigation error:", e);
      } finally {
        setLoadingIrrigation(false);
      }

      // Pest Risk
      try {
        setLoadingPest(true);
        const pStage = cropStage?.Crop_Stage || "Vegetative";
        const params = new URLSearchParams({
          crop: farmerDetails.crop,
          crop_stage: pStage,
          rainfall: weather.Rainfall_mm || 0,
          temperature: weather.Temperature_C || 28,
          humidity: weather["Humidity_%"] || weather.Humidity || 60
        });
        const res = await apiFetch(`/api/pest-risk?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setPestData(data.Status === "Success" ? data : null);
        }
      } catch (e) {
        console.error("Pest error:", e);
      } finally {
        setLoadingPest(false);
      }
    };

    fetchAdvisories();
  }, [farmerDetails?.crop, weather, cropStage]);

  // ==========================================
  // FETCH YIELD PREDICTION
  // ==========================================
  useEffect(() => {
    const fetchYield = async () => {
      if (!farmerDetails?.crop || !farmerDetails?.area || !weather || !soilProfile) {
        setYieldData(null);
        return;
      }
      try {
        setLoadingYield(true);
        const areaHa = parseFloat(farmerDetails.area) * 0.404686;
        const currentYear = new Date().getFullYear();

        const params = new URLSearchParams({
          crop: farmerDetails.crop,
          area_ha: areaHa.toFixed(2),
          year: currentYear,
          temperature: weather.Temperature_C || 28,
          humidity: weather["Humidity_%"] || weather.Humidity || 60,
          ph: soilProfile.pH || 7.0,
          rainfall: weather.Rainfall_mm || 800,
          wind_speed: weather.Wind_Speed_kmh || 10
        });

        const res = await apiFetch(`/api/yield-prediction?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setYieldData(data.Status === "Success" ? data : null);
        }
      } catch (e) {
        console.error("Yield error:", e);
        setYieldData(null);
      } finally {
        setLoadingYield(false);
      }
    };
    fetchYield();
  }, [farmerDetails, weather, soilProfile]);

  // ==========================================
  // FETCH FARM HISTORY RECORDS
  // ==========================================
  useEffect(() => {
    const fetchRecords = async () => {
      if (!farmerDetails?.id) return;
      try {
        setLoadingRecords(true);
        const res = await apiFetch(`/api/farmers/${farmerDetails.id}/records`);
        if (res.ok) {
          const data = await res.json();
          setFarmRecords(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error("Records error:", e);
      } finally {
        setLoadingRecords(false);
      }
    };
    fetchRecords();
  }, [farmerDetails?.id]);

  // ==========================================
  // TRANSITION TO SOWN HANDLERS
  // ==========================================
  const handleOpenTransition = (suggestedCrop = "") => {
    const recCrop = suggestedCrop || farmerDetails?.crop || (recommendations[0]?.Crop || "Soybean");
    setTransitionCrop(recCrop);
    const today = new Date().toISOString().split("T")[0];
    setTransitionSowingDate(farmerDetails?.sowingDate || today);
    setTransitionError("");
    setShowTransitionModal(true);
  };

  const handleConfirmTransition = async (e) => {
    e.preventDefault();
    if (!farmerDetails?.id) return;
    if (!transitionCrop) {
      setTransitionError(language === "hi" ? "कृपया फसल चुनें।" : language === "mr" ? "कृपया पीक निवडा." : "Please select a crop.");
      return;
    }
    if (!transitionSowingDate) {
      setTransitionError(language === "hi" ? "कृपया बुवाई की तारीख चुनें।" : language === "mr" ? "कृपया पेरणीची तारीख निवडा." : "Please select a sowing date.");
      return;
    }

    try {
      setTransitionSaving(true);
      setTransitionError("");
      const payload = {
        farmer_name: farmerDetails.farmerName,
        mobile: farmerDetails.mobile,
        location: farmerDetails.location,
        area: parseFloat(farmerDetails.area) || 1.0,
        farming_mode: "already_sown",
        season: targetSeason || farmerDetails.season,
        crop: transitionCrop.trim(),
        sowing_date: transitionSowingDate
      };

      const res = await apiFetch(`/api/farmers/${farmerDetails.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Failed to transition to sown mode");
      const updated = await res.json();
      setFarmerDetails({
        id: updated.id,
        farmerName: updated.farmer_name,
        mobile: updated.mobile,
        location: updated.location,
        area: updated.area,
        farmingMode: updated.farming_mode || "already_sown",
        season: updated.season,
        crop: updated.crop,
        sowingDate: updated.sowing_date
      });

      // Confirm and generate journey tasks
      try {
        const jRes = await apiFetch("/api/crop-journey/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            farmer_id: farmerDetails.id,
            crop_name: transitionCrop.trim(),
            farming_mode: "already_sown",
            sowing_date: transitionSowingDate,
            plot_name: "Main Farm Plot"
          })
        });
        if (jRes.ok) {
          const jData = await jRes.json();
          setActiveJourneys([jData]);
        }
      } catch (jErr) {
        console.warn("Journey transition sync notice:", jErr);
      }

      setShowTransitionModal(false);
    } catch (err) {
      console.error("Transition error:", err);
      setTransitionError(err.message || "Failed to update mode.");
    } finally {
      setTransitionSaving(false);
    }
  };

  // Calculate unread alerts
  const unreadAlertsCount = (
    (irrigationData?.Irrigation_Priority?.toLowerCase().includes("high") ? 1 : 0) +
    (pestData?.Pest_Disease_Risk?.toLowerCase().includes("high") ? 1 : 0) +
    (fertilizerData?.Deficiencies?.length > 0 ? 1 : 0)
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.goodMorning || "Good morning";
    if (hour < 17) return t.goodAfternoon || "Good afternoon";
    return t.goodEvening || "Good evening";
  };

  return (
    <div className="dashboard-app-shell">
      {/* Top Header */}
      <TopNav
        currentTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onOpenAI={() => setIsAIOpen(true)}
        farmerDetails={farmerDetails}
        language={language}
        onLanguageChange={onLanguageChange}
        unreadAlertsCount={unreadAlertsCount}
        onSignOut={onSignOut}
      />

      {/* Main Content Area */}
      <main className="dashboard-main-content">
        <div className="content-container">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div className="dashboard-view-wrapper">
              {/* Farmer Greeting Banner */}
                <div className="greeting-banner">
                <div className="greeting-text-wrap">
                  <h1 className="greeting-title">
                    {getGreeting()}, {farmerDetails?.farmerName || "Farmer"} 👋
                  </h1>
                  <p className="greeting-subtitle">
                    {isPlanMode
                      ? (t.planningModeGreeting || "You are currently planning crops before sowing. View candidate crops below.")
                      : (t.dashboardSubtitle || "Here's what's happening on your farm today.")}
                  </p>
                </div>
                <div className="greeting-farm-badge hide-mobile">
                  <span>{isPlanMode ? "🌱" : "🌾"}</span>
                  <span>
                    {farmerDetails?.location || (t.myFarmLabel || "My Farm")}
                    {isPlanMode
                      ? (t.farmBadgePlanning || " • Planning")
                      : (farmerDetails?.crop ? ` • ${getCropDisplayName(farmerDetails.crop, language)}` : "")}
                  </span>
                </div>
              </div>

              {/* Active Crop Journey Hub OR Planning Empty State */}
              {activeJourneys.length > 0 ? (
                <div style={{ marginBottom: "24px" }}>
                  <CropJourneyCard
                    journey={activeJourneys[0]}
                    locationName={farmerDetails?.location}
                    language={language}
                    onOpenFullJourney={() => setSelectedJourneyModal(activeJourneys[0])}
                    onTaskToggled={(updatedJourney) => {
                      setActiveJourneys([updatedJourney]);
                    }}
                    onUpdateSowingDate={(updatedJourney) => {
                      setActiveJourneys([updatedJourney]);
                      setFarmerDetails((prev) => ({
                        ...prev,
                        sowingDate: updatedJourney.sowing_date
                      }));
                    }}
                  />
                </div>
              ) : isPlanMode ? (
                <div style={{ marginBottom: "24px" }}>
                  <EmptyJourneyCard
                    locationName={farmerDetails?.location}
                    season={targetSeason || farmerDetails?.season}
                    language={language}
                    onBrowseCrops={() => setActiveTab("crops")}
                  />
                </div>
              ) : null}

              {/* Weather Hero Card */}
              <WeatherHero
                weather={weather}
                loading={loadingWeather}
                error={weatherError}
                onRetry={fetchWeather}
                locationName={farmerDetails?.location}
                language={language}
              />

              {/* Today's Farm Action Prioritized Hero */}
              <FarmActionHero
                weather={weather}
                cropStage={cropStage}
                irrigationData={irrigationData}
                pestData={pestData}
                fertilizerData={fertilizerData}
                farmingMode={farmerDetails?.farmingMode}
                language={language}
                onActionClick={(actionType) => {
                  if (actionType === "stage") {
                    setActiveTab("crops");
                  } else if (actionType === "pest" || actionType === "irrigation") {
                    setActiveTab("alerts");
                  } else if (actionType === "fertilizer") {
                    const el = document.getElementById("fertilizer-card-section");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                  }
                }}
              />

              {/* Main Telemetry & Insights 2-Column Grid */}
              <div className="dashboard-telemetry-grid">
                <div className="telemetry-column">
                  <CropStageCard
                    cropStage={cropStage}
                    loading={loadingCropStage}
                    cropName={farmerDetails?.crop}
                    sowingDate={farmerDetails?.sowingDate}
                    farmingMode={farmerDetails?.farmingMode}
                    onViewCrops={() => setActiveTab("crops")}
                    onTransition={() => handleOpenTransition()}
                    language={language}
                  />

                  <SoilCard
                    soilProfile={soilProfile}
                    loading={loadingSoil}
                    locationName={farmerDetails?.location}
                    language={language}
                  />

                  <YieldCard
                    yieldData={yieldData}
                    loading={loadingYield}
                    cropName={farmerDetails?.crop}
                    areaAcres={farmerDetails?.area}
                    language={language}
                  />
                </div>

                <div className="telemetry-column">
                  <div id="fertilizer-card-section">
                    <FertilizerCard
                      fertilizerData={fertilizerData}
                      loading={loadingFertilizer}
                      cropName={farmerDetails?.crop}
                      language={language}
                    />
                  </div>

                  <PestCard
                    pestData={pestData}
                    loading={loadingPest}
                    cropName={farmerDetails?.crop}
                    language={language}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Crops Tab */}
          {activeTab === "crops" && (
            <CropsView
              recommendations={recommendations}
              loading={loadingRecommendations}
              currentCrop={farmerDetails?.crop}
              locationName={farmerDetails?.location}
              season={targetSeason || farmerDetails?.season}
              requestedSeason={farmerDetails?.season}
              calendarGuidance={calendarGuidance}
              scoreDisclaimer={scoreDisclaimer}
              farmingMode={farmerDetails?.farmingMode}
              language={language}
              farmerId={farmerDetails?.id}
              onSelectCrop={(cropName) => handleOpenTransition(cropName)}
              onJourneyConfirmed={(newJourney) => {
                setActiveJourneys([newJourney]);
                setFarmerDetails((prev) => ({
                  ...prev,
                  crop: newJourney.crop_name,
                  sowingDate: newJourney.sowing_date,
                  farmingMode: newJourney.farming_mode
                }));
                setActiveTab("dashboard");
              }}
            />
          )}

          {/* History Tab */}
          {activeTab === "history" && (
            <FarmHistoryView
              farmRecords={farmRecords}
              loading={loadingRecords}
              farmerId={farmerDetails?.id}
              farmerDetails={farmerDetails}
              language={language}
              onRecordAdded={(newRec) => setFarmRecords((prev) => [newRec, ...prev])}
              onRefreshJourneys={fetchJourneys}
              onNavigateToCrops={(cropName, season) => {
                if (cropName) {
                  setPendingPlanCrop({ cropName, season });
                } else {
                  setActiveTab("crops");
                }
              }}
            />
          )}

          {/* Alerts Tab */}
          {activeTab === "alerts" && (
            <AlertsView
              weather={weather}
              cropStage={cropStage}
              irrigationData={irrigationData}
              pestData={pestData}
              fertilizerData={fertilizerData}
              farmerDetails={farmerDetails}
              language={language}
            />
          )}

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <ProfileView
              farmerDetails={farmerDetails}
              language={language}
              onLanguageChange={onLanguageChange}
              onProfileUpdated={(updated) => setFarmerDetails(updated)}
              onTransitionToSown={() => handleOpenTransition()}
              onSignOut={onSignOut}
            />
          )}
        </div>
      </main>

      {/* Transition to Sown Modal */}
      {showTransitionModal && (
        <div className="modal-backdrop" onClick={() => setShowTransitionModal(false)}>
          <div
            className="transition-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="transition-modal-header">
              <h3 className="transition-modal-title">
                <span>🌱</span>
                <span>
                  {language === "hi"
                    ? "बुवाई विवरण दर्ज करें (सक्रिय मोड)"
                    : language === "mr"
                    ? "पेरणी तपशील नोंदवा (सक्रिय मोड)"
                    : "Record Sowing & Activate Advisory"}
                </span>
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowTransitionModal(false)}
                aria-label="Close"
              >
                <XIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmTransition} className="profile-form">
              {transitionError && (
                <div className="form-error-banner">
                  <span>⚠️ {transitionError}</span>
                </div>
              )}

              <p style={{ fontSize: "13px", color: "var(--text-2)", margin: "0 0 16px 0", lineHeight: "1.4" }}>
                {language === "hi"
                  ? "फसल और बुवाई की तारीख दर्ज करने पर एग्रीनेक्सा आपके खेत के लिए दिन-प्रतिदिन विकास अवस्था, सिंचन अलर्ट और कीट जोखिम विश्लेषण शुरू करेगा।"
                  : language === "mr"
                  ? "पीक आणि पेरणीची तारीख नोंदवल्यास अॅग्रीनेक्सा तुमच्या शेतासाठी वाढीची अवस्था, सिंचन आणि कीड नियंत्रण सल्ला सुरू करेल."
                  : "Recording your sown crop and sowing date enables real-time crop stage progression, irrigation advisories, and pest risk monitoring."}
              </p>

              <div className="form-group">
                <label className="form-label">
                  {language === "hi" ? "बोई गई फसल का नाम" : language === "mr" ? "पेरलेले पीक" : "Sown Crop Name"} *
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Soybean, Cotton, Wheat"
                  value={transitionCrop}
                  onChange={(e) => setTransitionCrop(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  {language === "hi" ? "बुवाई की तारीख" : language === "mr" ? "पेरणीची तारीख" : "Sowing Date"} *
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={transitionSowingDate}
                  onChange={(e) => setTransitionSowingDate(e.target.value)}
                  required
                />
              </div>

              <div className="profile-form-footer" style={{ marginTop: "20px" }}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowTransitionModal(false)}
                >
                  {language === "hi" ? "रद्द करें" : language === "mr" ? "रद्द करा" : "Cancel"}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={transitionSaving}
                >
                  🌱 {language === "hi" ? "बुवाई पुष्टि करें" : language === "mr" ? "पेरणी निश्चित करा" : "Confirm Sowing"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Crop Journey Timeline Modal */}
      {selectedJourneyModal && (
        <FullJourneyModal
          journey={selectedJourneyModal}
          language={language}
          onTaskToggled={(updatedJourney) => {
            setSelectedJourneyModal(updatedJourney);
            setActiveJourneys((prev) =>
              prev.map((j) => (j.id === updatedJourney.id ? updatedJourney : j))
            );
          }}
          onClose={() => setSelectedJourneyModal(null)}
        />
      )}

      {/* Plan This Crop Modal — opened from Next Crop Advisor */}
      {pendingPlanCrop && (
        <CropReviewModal
          cropData={{
            Crop: pendingPlanCrop.cropName,
            Final_Score: 80,
            Historical_Score: 80
          }}
          district={farmerDetails?.location}
          season={pendingPlanCrop.season || farmerDetails?.season || "Kharif"}
          farmerId={farmerDetails?.id}
          language={language}
          onConfirmed={(newJourney) => {
            setPendingPlanCrop(null);
            setActiveJourneys([newJourney]);
            setFarmerDetails((prev) => ({
              ...prev,
              crop: newJourney.crop_name,
              sowingDate: newJourney.sowing_date,
              farmingMode: newJourney.farming_mode
            }));
            fetchJourneys();
            setActiveTab("dashboard");
          }}
          onClose={() => setPendingPlanCrop(null)}
        />
      )}

      {/* ── Circular AI Assistant FAB (bottom-right, desktop + mobile) ── */}
      <button
        type="button"
        className="ai-fab"
        onClick={() => setIsAIOpen(true)}
        aria-label={language === "hi" ? "एआई से पूछें" : language === "mr" ? "एआयला विचारा" : "Ask AI"}
      >
        {/* Breathing glow ring — absolutely positioned, stays inside circle */}
        <span className="ai-fab__glow" aria-hidden="true" />

        {/* Inner wrapper: float + tilt animations live here only */}
        <span className="ai-fab__inner" aria-hidden="true">
          {/* Custom SVG: robot face with sprout */}
          <svg
            className="ai-fab__svg"
            viewBox="0 0 56 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* ── Sprout / leaf on top of head ── */}
            <g className="ai-fab__sprout">
              {/* stem */}
              <line x1="28" y1="16" x2="28" y2="10" stroke="#22C55E" strokeWidth="1.8" strokeLinecap="round"/>
              {/* left leaf */}
              <path d="M28 13 C24 10 20 11 21 15 C22 17 26 15 28 13Z" fill="#84CC16" opacity="0.9"/>
              {/* right leaf */}
              <path d="M28 11 C32 8 36 10 34 14 C33 16 29 13 28 11Z" fill="#4ADE80" opacity="0.9"/>
              {/* leaf vein left */}
              <path d="M28 13 C25 12 22 13" stroke="#16A34A" strokeWidth="0.6" strokeLinecap="round" opacity="0.7"/>
              {/* leaf vein right */}
              <path d="M28 11 C31 10 33 12" stroke="#15803D" strokeWidth="0.6" strokeLinecap="round" opacity="0.7"/>
            </g>

            {/* ── Robot head ── */}
            {/* Antenna */}
            <line x1="28" y1="16" x2="28" y2="19" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="28" cy="19.5" r="1.5" fill="#34D399"/>

            {/* Head body */}
            <rect x="16" y="19" width="24" height="18" rx="6" fill="#F8FAF5"/>
            {/* Head top highlight */}
            <rect x="16" y="19" width="24" height="7" rx="6" fill="rgba(255,255,255,0.10)"/>
            {/* Head bottom shadow */}
            <rect x="16" y="31" width="24" height="6" rx="4" fill="rgba(0,0,0,0.12)"/>

            {/* Eyes — glow white ovals */}
            <ellipse cx="23" cy="27" rx="3.2" ry="3.2" fill="#22C55E" opacity="0.95"/>
            <ellipse cx="33" cy="27" rx="3.2" ry="3.2" fill="#22C55E" opacity="0.95"/>
            {/* Pupils */}
            <circle cx="23.5" cy="27" r="1.8" fill="#065F46"/>
            <circle cx="33.5" cy="27" r="1.8" fill="#065F46"/>
            {/* Eye shine */}
            <circle cx="24.3" cy="25.9" r="0.7" fill="white" opacity="0.9"/>
            <circle cx="34.3" cy="25.9" r="0.7" fill="white" opacity="0.9"/>

            {/* Mouth — friendly arc */}
            <path d="M23 32 Q28 35.5 33 32" stroke="#22C55E" strokeWidth="1.6" strokeLinecap="round" fill="none"/>

            {/* Ear nubs */}
            <rect x="12.5" y="23" width="4" height="8" rx="2" fill="url(#headGrad)" opacity="0.8"/>
            <rect x="39.5" y="23" width="4" height="8" rx="2" fill="url(#headGrad)" opacity="0.8"/>
            {/* Ear highlight */}
            <rect x="13" y="24" width="2" height="3" rx="1" fill="rgba(255,255,255,0.15)"/>
            <rect x="40" y="24" width="2" height="3" rx="1" fill="rgba(255,255,255,0.15)"/>

            {/* ── Robot body / torso ── */}
            <rect x="19" y="37" width="18" height="12" rx="5" fill="#F8FAF5"/>
            {/* Body highlight */}
            <rect x="19" y="37" width="18" height="5" rx="5" fill="rgba(255,255,255,0.10)"/>
            {/* Chest panel */}
            <rect x="23" y="40" width="10" height="5" rx="2.5" fill="rgba(0,0,0,0.15)"/>
            {/* Panel LEDs */}
            <circle cx="26" cy="42.5" r="1" fill="#4ADE80" opacity="0.9"/>
            <circle cx="28" cy="42.5" r="1" fill="#34D399" opacity="0.7"/>
            <circle cx="30" cy="42.5" r="1" fill="#6EE7B7" opacity="0.5"/>

            {/* ── Gradient defs ── */}
            <defs>
              <linearGradient id="headGrad" x1="16" y1="19" x2="40" y2="37" gradientUnits="userSpaceOnUse">
                <stop offset="0%"   stopColor="#059669"/>
                <stop offset="100%" stopColor="#064E3B"/>
              </linearGradient>
              <linearGradient id="bodyGrad" x1="19" y1="37" x2="37" y2="49" gradientUnits="userSpaceOnUse">
                <stop offset="0%"   stopColor="#047857"/>
                <stop offset="100%" stopColor="#022C22"/>
              </linearGradient>
            </defs>
          </svg>

          {/* Online status dot — inside circle, top-right quadrant */}
          <span className="ai-fab__dot" aria-hidden="true" />
        </span>

        {/* Tooltip label — hover only, separate from circle */}
        <span className="ai-fab__tooltip" aria-hidden="true">
          {language === "hi" ? "एआई से पूछें" : language === "mr" ? "एआयला विचारा" : "Ask AI"}
        </span>
      </button>

      {/* AI Assistant Sheet / Modal */}
      <AIAssistant
        farmerDetails={farmerDetails}
        weather={weather}
        soilProfile={soilProfile}
        cropStage={cropStage}
        irrigationData={irrigationData}
        pestData={pestData}
        yieldData={yieldData}
        appLanguage={language}
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
      />

      {/* Mobile Sticky Bottom Navigation */}
      <BottomNav
        currentTab={activeTab}
        onTabChange={(tab) => {
          if (tab === "assistant") {
            setIsAIOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenAI={() => setIsAIOpen(true)}
        farmerDetails={farmerDetails}
        language={language}
        unreadAlertsCount={unreadAlertsCount}
      />
    </div>
  );
}