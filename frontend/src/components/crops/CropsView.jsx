import React, { useState } from "react";
import Card from "../common/Card";
import SectionHeader from "../common/SectionHeader";
import StatusPill from "../common/StatusPill";
import Skeleton from "../common/Skeleton";
import EmptyState from "../common/EmptyState";
import Button from "../common/Button";
import translations from "../../translations";
import { LeafIcon, ChevronRightIcon, SparklesIcon, CheckIcon, XIcon, CalendarIcon } from "../common/Icons";
import { getCropImageUrl, handleCropImageError } from "./cropImageMap";
import { getCropCategory, getEstimatedDuration } from "./cropDescriptions";
import { getCropDisplayName, getSeasonDisplayName, getStatusTagDisplayName } from "../../utils/agriculturalI18n";
import CropReviewModal from "./CropReviewModal";

export default function CropsView({
  recommendations = [],
  loading,
  currentCrop,
  locationName,
  season,
  requestedSeason,
  calendarGuidance,
  scoreDisclaimer,
  farmingMode = "already_sown",
  language = "en",
  farmerId,
  onSelectCrop,
  onJourneyConfirmed
}) {
  const t = translations[language] || translations.en;
  const [selectedCropDetail, setSelectedCropDetail] = useState(null);
  const [reviewCrop, setReviewCrop] = useState(null);
  const [detailTab, setDetailTab] = useState("overview");

  const isPlanMode = farmingMode === "plan_before_sowing";

  if (loading) {
    return (
      <div className="crops-view-container">
        <SectionHeader
          title={
            language === "hi"
              ? "फसल सुझाव"
              : language === "mr"
              ? "पीक शिफारसी"
              : "Crop Recommendations"
          }
          subtitle={
            language === "hi"
              ? "आपके क्षेत्र और मौसम के लिए उपयुक्त फसलें"
              : language === "mr"
              ? "तुमच्या क्षेत्रासाठी व हंगामासाठी योग्य पिके"
              : "AI recommendations for your district & season"
          }
        />
        <div className="crops-grid">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <Skeleton width="60%" height="24px" style={{ marginBottom: "12px" }} />
              <Skeleton width="40%" height="18px" style={{ marginBottom: "16px" }} />
              <Skeleton width="100%" height="40px" borderRadius="var(--radius-md)" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="crops-view-container">
      <SectionHeader
        title={
          language === "hi"
            ? "फसल सुझाव"
            : language === "mr"
            ? "पीक शिफारसी"
            : "Crop Recommendations"
        }
        subtitle={
          locationName && season
            ? `${locationName} • ${getSeasonDisplayName(season, language)} ${isPlanMode ? (language === "hi" ? "• (योजना चरण)" : language === "mr" ? "• (नियोजन टप्पा)" : "• (Planning Phase)") : ""}`
            : (language === "hi"
                ? "जलवायु और मिट्टी के आधार पर फसलों की उपयुक्तता"
                : language === "mr"
                ? "हवामान आणि मातीवर आधारित पिकांची शिफारस"
                : "Ranked by historical yield & soil compatibility")
        }
      />

      {/* Calendar Guidance Banner (if farmer selected 'Not sure') */}
      {calendarGuidance && (
        <div className="calendar-guidance-banner">
          <div className="calendar-guidance-icon">📅</div>
          <div className="calendar-guidance-content">
            <span className="calendar-guidance-tag">
              {t.calendarGuidanceTag || "Regional Agro-Climatic Calendar"}
            </span>
            <p className="calendar-guidance-text">
              {calendarGuidance.explanation ||
                (language === "hi"
                  ? `आपने 'अभी निश्चित नहीं' चुना था। महाराष्ट्र के क्षेत्रीय कृषि कैलेंडर के आधार पर वर्तमान सक्रिय मौसम ${getSeasonDisplayName(season, language)} है। मौसम बिना आधार के नहीं चुना गया है।`
                  : language === "mr"
                  ? `तुम्ही 'अजून निश्चित नाही' निवडले होते. महाराष्ट्राच्या प्रादेशिक दिनदर्शिकेनुसार सध्याचा सक्रिय हंगाम ${getSeasonDisplayName(season, language)} आहे. हंगाम शांतपणे तयार केलेला नाही.`
                  : `You selected 'Not sure'. Based on the Maharashtra regional agricultural calendar, the active cropping season is ${getSeasonDisplayName(season, language)} (Sowing: ${calendarGuidance.sowing_window || "Seasonal"}). We never silently invent a season.`)}
            </p>
          </div>
        </div>
      )}

      {recommendations.length === 0 ? (
        <Card>
          <EmptyState
            icon="🌾"
            title={t.recommendationsUnavailable || "No Recommendations Found"}
            description={
              t.noHistoricalCropData ||
              (language === "hi"
                ? "इस स्थान और मौसम के लिए कोई ऐतिहासिक फसल रिकॉर्ड नहीं मिला।"
                : language === "mr"
                ? "या ठिकाणासाठी आणि हंगामासाठी कोणताही ऐतिहासिक पीक डेटा सापडला नाही."
                : "No historical crop records found for this district and season.")
            }
          />
        </Card>
      ) : (
        <div className="crop-summary-grid">
          {recommendations.map((rec, index) => {
            const cropName = rec.Crop || rec.crop || "Unknown Crop";
            const finalScore = Number(rec.Final_Score ?? rec.final_score ?? rec.Suitability_Score ?? 80);
            const soilScore = rec.Soil_Score !== undefined && rec.Soil_Score !== null
              ? Number(rec.Soil_Score)
              : rec.soil_score !== undefined && rec.soil_score !== null
              ? Number(rec.soil_score)
              : null;
            const histScore = Number(rec.Historical_Score ?? rec.historical_score ?? 85);
            const soilStatus = rec.Soil_Status || rec.soil_status || "Compatible";
            const isCurrent = currentCrop && currentCrop.toLowerCase() === cropName.toLowerCase();
            const cropImage = getCropImageUrl(cropName);
            const cropCategory = getCropCategory(cropName, language);
            const durationDays = getEstimatedDuration(cropName);

            return (
              <div
                key={index}
                className={`crop-summary-card ${isCurrent ? "current-crop-active" : ""}`}
                onClick={() => setReviewCrop(rec)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setReviewCrop(rec); }}
              >
                {/* Visual Media Header */}
                <div className="csc-media-header">
                  <img
                    src={cropImage}
                    alt={cropName}
                    className="csc-crop-photo"
                    loading="lazy"
                    onError={handleCropImageError}
                  />
                  <div className="csc-media-overlay-gradient" />
                  <div className="csc-top-badges">
                    <span className="csc-rank-badge">#{index + 1}</span>
                    {isCurrent && (
                      <span className="csc-active-crop-badge">
                        🌾 {t.activeCropBadge || "Active Crop"}
                      </span>
                    )}
                  </div>
                  <div className="csc-category-chip">{cropCategory}</div>
                </div>

                {/* Card Content Body */}
                <div className="csc-body">
                  <div className="csc-title-row">
                    <h3 className="csc-crop-title">{getCropDisplayName(cropName, language)}</h3>
                  </div>

                  {/* Season Meta */}
                  <div className="csc-meta-row">
                    <span className="csc-meta-item">
                      <span className="csc-meta-icon">☀️</span>
                      <span className="csc-meta-text">{getSeasonDisplayName(season || "Kharif", language)}</span>
                    </span>
                  </div>

                  {/* Suitability Score Section */}
                  <div className="csc-suitability-section">
                    <div className="csc-suitability-header">
                      <span className="csc-suitability-label">
                        {t.suitabilityLabel || "Suitability:"}
                      </span>
                      <span className="csc-suitability-val">{finalScore.toFixed(2)}%</span>
                    </div>
                    <div className="csc-suitability-track">
                      <div
                        className="csc-suitability-fill"
                        style={{ width: `${Math.min(100, Math.max(8, finalScore))}%` }}
                      />
                    </div>
                    <span className="csc-score-caption">
                      {t.scoreCaption || "Agronomic recommendation score (0–100)"}
                    </span>
                  </div>

                  {/* "Why this crop?" Section */}
                  <div className="csc-why-box">
                    <div className="csc-why-header">
                      <span className="csc-why-icon">💡</span>
                      <strong className="csc-why-title">
                        {t.whyThisCrop || "Why this crop?"}
                      </strong>
                    </div>
                    <ul className="csc-why-list">
                      <li>
                        <span className="csc-why-bullet">•</span>
                        <span className="csc-why-text">
                          <strong>{t.whyHistoricalYield || "Historical district yield match:"}</strong>{" "}
                          {histScore.toFixed(2)}%
                        </span>
                      </li>
                      <li>
                        <span className="csc-why-bullet">•</span>
                        <span className="csc-why-text">
                          <strong>{t.whySoilCompatibility || "Soil nutrient compatibility:"}</strong>{" "}
                          {soilScore !== null ? `${soilScore.toFixed(2)}%` : getStatusTagDisplayName(soilStatus || "Compatible", language)}
                        </span>
                      </li>
                      <li>
                        <span className="csc-why-bullet">•</span>
                        <span className="csc-why-text">
                          <strong>{t.whyGrowingDuration || "Growing duration:"}</strong>{" "}
                          {durationDays} {t.durationSuffix || "days from sowing to harvest"}
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Clear View Crop Details Action */}
                  <button
                    type="button"
                    className="csc-details-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReviewCrop(rec);
                    }}
                  >
                    <span>🌱 {t.viewCropDetailsBtn || "View Crop Details"}</span>
                    <ChevronRightIcon size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}



      {/* Sowing Window & Crop Journey Review Modal */}
      {reviewCrop && (
        <CropReviewModal
          cropData={reviewCrop}
          district={locationName}
          season={season}
          farmerId={farmerId}
          language={language}
          onConfirmed={(confirmedJourney) => {
            setReviewCrop(null);
            onJourneyConfirmed?.(confirmedJourney);
          }}
          onClose={() => setReviewCrop(null)}
        />
      )}
    </div>
  );
}
