import React from "react";
import ActionCard from "../common/ActionCard";
import Icon from "../common/Icons";
import translations from "../../translations";
import {
  getCropDisplayName,
  getStatusTagDisplayName,
  getLocalizedAdvisory,
} from "../../utils/agriculturalI18n";

/**
 * Priority / Risk Tone Resolver
 * Maps priority or risk level strings to semantic color tones:
 * - "risk": Urgent, High, Severe (Red/Rose)
 * - "watch": Medium, Moderate, Warning (Amber/Yellow)
 * - "act": Info/Action required (Sky/Water Blue)
 * - "good": Normal, Safe, Optimal (Green)
 */
function priorityTone(str = "") {
  const s = String(str).toLowerCase();
  if (s.includes("high") || s.includes("urgent") || s.includes("severe") || s.includes("alert")) return "risk";
  if (s.includes("med") || s.includes("moderate") || s.includes("watch")) return "watch";
  if (s.includes("low") || s.includes("safe") || s.includes("normal") || s.includes("optimal")) return "good";
  return "good";
}

/**
 * FarmActionHero
 * Single Unified Outer Container for Today's Farm Actions:
 * - Module Header (Title, Agricultural Icon, Dynamic Alert Badge, Subtitle)
 * - Responsive 4-Action Cards Grid:
 *   1. Crop Planning
 *   2. Fertilizer Advice
 *   3. Irrigation Advice
 *   4. Pest and Disease Protection
 */
export default function FarmActionHero({
  weather,
  cropStage,
  irrigationData,
  pestData,
  fertilizerData,
  farmingMode = "already_sown",
  language = "en",
  onActionClick,
}) {
  const t = translations[language] || translations.en;
  const isPlanMode = farmingMode === "plan_before_sowing";

  // ─────────────────────────────────────────────────────────────────────────
  // 1. CROP PLANNING / CROP STAGE CARD
  // ─────────────────────────────────────────────────────────────────────────
  const cropCard = (() => {
    if (isPlanMode) {
      return {
        id: "stage",
        iconName: "plant",
        category: t.actionCropPlanning || "Crop Planning",
        title: t.actionCropPlanningActiveTitle || "Pre-Sowing Planning Active",
        description: t.actionCropPlanningActiveDesc || "View AI-ranked crops suited to your district and plan before sowing.",
        tone: "good",
        statusLabel: t.actionStatusPlanning || "Planning",
        onClick: () => onActionClick?.("stage"),
      };
    }

    if (cropStage && (cropStage.Stage_Action || cropStage.Action)) {
      const actionText = cropStage.Stage_Action || cropStage.Action;
      const localizedCrop = getCropDisplayName(cropStage.Crop || "Crop", language);
      const stageName = getStatusTagDisplayName(
        cropStage.Crop_Stage || cropStage.Stage || "Active",
        language
      );
      return {
        id: "stage",
        iconName: "plant",
        category: t.actionCropStage || "Crop Stage",
        title: `${localizedCrop} — ${stageName}`,
        description: getLocalizedAdvisory(actionText, language),
        tone: "good",
        statusLabel: stageName,
        onClick: () => onActionClick?.("stage"),
      };
    }

    // Default pre-sowing / general recommendation fallback
    return {
      id: "stage",
      iconName: "plant",
      category: t.actionCropPlanning || "Crop Planning",
      title: t.actionCropPlanningDefaultTitle || "View Crop Recommendations",
      description: t.actionCropPlanningDefaultDesc || "Explore AI crop recommendations suited to your location and season.",
      tone: "good",
      statusLabel: null,
      onClick: () => onActionClick?.("stage"),
    };
  })();

  // ─────────────────────────────────────────────────────────────────────────
  // 2. FERTILIZER ADVICE CARD
  // ─────────────────────────────────────────────────────────────────────────
  const fertCard = (() => {
    const hasData =
      fertilizerData &&
      (fertilizerData.Recommendation ||
        (fertilizerData.Deficiencies && fertilizerData.Deficiencies.length > 0) ||
        (fertilizerData.Recommendations && fertilizerData.Recommendations.length > 0));

    if (hasData) {
      const hasDeficiency =
        fertilizerData.Deficiencies && fertilizerData.Deficiencies.length > 0;
      const recText =
        fertilizerData.Recommendation ||
        (fertilizerData.Recommendations && fertilizerData.Recommendations.length > 0
          ? `${t.fertilizer || "Fertilizer"}: ${fertilizerData.Recommendations.map((r) => r.Fertilizer).join(", ")}`
          : t.actionFertilizerDefaultDesc);

      return {
        id: "fertilizer",
        iconName: "flask",
        category: t.actionFertilizerAdvice || "Fertilizer Advice",
        title: t.actionFertilizerTitle || "Fertilizer Advisory",
        description: getLocalizedAdvisory(recText, language),
        tone: hasDeficiency ? "watch" : "good",
        statusLabel: hasDeficiency
          ? (t.actionFertilizerDeficitStatus || "Nutrient Deficit")
          : (t.actionFertilizerBalancedStatus || "Balanced"),
        onClick: () => onActionClick?.("fertilizer"),
      };
    }

    return {
      id: "fertilizer",
      iconName: "flask",
      category: t.actionFertilizerAdvice || "Fertilizer Advice",
      title: t.actionFertilizerDefaultTitle || "Fertilizer Advice",
      description: t.actionFertilizerDefaultDesc || "View crop-stage NPK and micronutrient recommendations for your crop.",
      tone: "good",
      statusLabel: null,
      onClick: () => onActionClick?.("fertilizer"),
    };
  })();

  // ─────────────────────────────────────────────────────────────────────────
  // 3. IRRIGATION ADVICE CARD
  // ─────────────────────────────────────────────────────────────────────────
  const irrigCard = (() => {
    if (irrigationData) {
      const priority = irrigationData.Irrigation_Priority || irrigationData.Priority || "";
      const tone = priorityTone(priority) === "risk" ? "risk" : priorityTone(priority) === "watch" ? "watch" : "act";
      const advice = irrigationData.Irrigation_Advice || irrigationData.Advice || "";
      const statusLabel =
        tone === "risk"
          ? (t.actionStatusHighPriority || "High Priority")
          : tone === "watch"
          ? (t.actionStatusModerate || "Moderate")
          : (t.actionStatusNormal || "Normal");

      return {
        id: "irrigation",
        iconName: "droplet",
        category: t.actionIrrigationAdvice || "Irrigation Advice",
        title: t.actionIrrigationTitle || "Irrigation Advisory",
        description: advice
          ? getLocalizedAdvisory(advice, language)
          : (t.actionIrrigationDefaultDesc || "Check soil moisture levels and watering schedule."),
        tone,
        statusLabel,
        onClick: () => onActionClick?.("irrigation"),
      };
    }

    return {
      id: "irrigation",
      iconName: "droplet",
      category: t.actionIrrigationAdvice || "Irrigation Advice",
      title: t.actionIrrigationTitle || "Irrigation Advisory",
      description: t.actionIrrigationDefaultDesc || "Check soil moisture and weather conditions to optimize your watering schedule.",
      tone: "act",
      statusLabel: null,
      onClick: () => onActionClick?.("irrigation"),
    };
  })();

  // ─────────────────────────────────────────────────────────────────────────
  // 4. PEST AND DISEASE PROTECTION CARD
  // ─────────────────────────────────────────────────────────────────────────
  const pestCard = (() => {
    if (pestData) {
      const risk = pestData.Pest_Disease_Risk || pestData.Risk || "";
      const tone = priorityTone(risk);
      const advice = pestData.Advice || "";
      const statusLabel =
        tone === "risk"
          ? (t.actionStatusHighRisk || "High Risk")
          : tone === "watch"
          ? (t.actionStatusModerate || "Moderate")
          : (t.actionStatusLowRisk || "Low Risk");

      return {
        id: "pest",
        iconName: "bug",
        category: t.actionPestProtection || "Pest & Disease Protection",
        title: t.actionPestTitle || "Pest & Disease Protection",
        description: advice
          ? getLocalizedAdvisory(advice, language)
          : `${t.pestRisk || "Pest Risk"}: ${getStatusTagDisplayName(risk || "Normal", language)}`,
        tone,
        statusLabel,
        onClick: () => onActionClick?.("pest"),
      };
    }

    return {
      id: "pest",
      iconName: "bug",
      category: t.actionPestProtection || "Pest & Disease Protection",
      title: t.actionPestTitle || "Pest & Disease Protection",
      description: t.actionPestDefaultDesc || "Monitor weather-driven pest and fungal disease risk for your crop.",
      tone: "good",
      statusLabel: null,
      onClick: () => onActionClick?.("pest"),
    };
  })();

  const cards = [cropCard, fertCard, irrigCard, pestCard];

  // Active alerts count (cards marked with 'risk' or 'watch')
  const alertCount = cards.filter((c) => c.tone === "risk" || c.tone === "watch").length;

  const badgeText =
    alertCount > 0
      ? (alertCount === 1
          ? (t.alertsCountSingular || (t.actionStatusAlert ? `1 ${t.actionStatusAlert}` : "1 Alert"))
          : `${alertCount} ${t.alertsCountPlural || t.actionStatusAlerts || "Alerts"}`)
      : null;

  return (
    <section className="farm-actions-module" aria-labelledby="farm-actions-heading">
      <div className="farm-actions-header">
        <div className="farm-actions-header__top">
          <div className="farm-actions-header__title-group">
            <div className="farm-actions-header__icon-box" aria-hidden="true">
              <Icon name="sprout" size={18} color="#15803D" strokeWidth={2} />
            </div>
            <h2 className="farm-actions-header__title" id="farm-actions-heading">
              {t.todayFarmAction || "Today's Farm Actions"}
            </h2>
          </div>
          {badgeText && (
            <span className="farm-actions-header__badge" aria-live="polite">
              <span className="farm-actions-header__badge-dot" aria-hidden="true" />
              {badgeText}
            </span>
          )}
        </div>
      </div>

      <div className="farm-actions-grid">
        {cards.map((card) => (
          <ActionCard
            key={card.id}
            iconName={card.iconName}
            category={card.category}
            title={card.title}
            description={card.description}
            tone={card.tone}
            statusLabel={card.statusLabel}
            onClick={card.onClick}
          />
        ))}
      </div>
    </section>
  );
}
