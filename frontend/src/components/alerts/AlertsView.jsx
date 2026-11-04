import React, { useState } from "react";
import Card from "../common/Card";
import SectionHeader from "../common/SectionHeader";
import StatusPill from "../common/StatusPill";
import EmptyState from "../common/EmptyState";
import translations from "../../translations";
import { AlertTriangleIcon, DropletIcon, LeafIcon, SparklesIcon, ShieldCheckIcon } from "../common/Icons";
import {
  getCropDisplayName,
  getWeatherConditionName,
  getStatusTagDisplayName,
  getLocalizedAdvisory
} from "../../utils/agriculturalI18n";

// ─── Alert type configuration ───────────────────────────────────────────────

function getAlertTypeConfig(category, urgency) {
  const palette = {
    urgent:   { border: "#EF4444", bg: "#FFF5F5", dot: "#EF4444", iconBg: "#FEE2E2" },
    advisory: { border: "#F59E0B", bg: "#FFFBEB", dot: "#F59E0B", iconBg: "#FEF3C7" },
    info:     { border: "#3B82F6", bg: "#EFF6FF", dot: "#3B82F6", iconBg: "#DBEAFE" },
    good:     { border: "#10B981", bg: "#F0FDF4", dot: "#10B981", iconBg: "#D1FAE5" },
  };
  return palette[urgency] || palette.info;
}

// ─── What-to-do-next action block ───────────────────────────────────────────

function ActionBlock({ action, t }) {
  if (!action) return null;
  return (
    <div className="alert-action-block">
      <div className="alert-action-header">
        <span className="alert-action-icon">✅</span>
        <strong className="alert-action-label">{t.whatToDoNext || "What to do next"}</strong>
      </div>
      <p className="alert-action-text">{action}</p>
    </div>
  );
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function AlertsView({
  weather,
  cropStage,
  irrigationData,
  pestData,
  fertilizerData,
  farmerDetails,
  language = "en"
}) {
  const t = translations[language] || translations.en;
  const [filter, setFilter] = useState("all");

  const alerts = [];
  const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // ── 1. Irrigation Alert ──────────────────────────────────────────────────
  if (irrigationData) {
    const p = (irrigationData.Irrigation_Priority || irrigationData.Priority || "").toLowerCase();
    const isHigh = p.includes("high") || p.includes("urgent");

    let actionMsg = isHigh ? t.irrigationHighAction : t.irrigationNormalAction;

    alerts.push({
      id: "irrigation-alert",
      category: "irrigation",
      urgency: isHigh ? "urgent" : "advisory",
      tone: isHigh ? "act" : "good",
      icon: <DropletIcon size={20} />,
      title: t.alertIrrigationTitle || "Irrigation Priority Update",
      message: getLocalizedAdvisory(
        irrigationData.Irrigation_Advice || irrigationData.Advice || "Check soil moisture before next irrigation.",
        language
      ),
      action: actionMsg,
      time: currentTime,
      isLive: true,
      tag: getStatusTagDisplayName(isHigh ? "High Priority" : "Standard", language)
    });
  }

  // ── 2. Pest Alert ────────────────────────────────────────────────────────
  if (pestData) {
    const risk = (pestData.Pest_Disease_Risk || "").toLowerCase();
    const isHigh = risk.includes("high") || risk.includes("severe");
    const isMed = risk.includes("med");
    const rawRisk = pestData.Pest_Disease_Risk || "Normal";

    let actionMsg = isHigh
      ? t.pestHighAction
      : isMed
      ? t.pestModerateAction
      : t.pestLowAction;

    alerts.push({
      id: "pest-alert",
      category: "pest",
      urgency: isHigh ? "urgent" : isMed ? "advisory" : "info",
      tone: isHigh ? "risk" : isMed ? "act" : "good",
      icon: <AlertTriangleIcon size={20} />,
      title: t.alertPestTitle || "Pest & Disease Risk Warning",
      message: getLocalizedAdvisory(
        pestData.Advice || `Pest risk is currently ${rawRisk}. Inspect crop leaves regularly.`,
        language
      ),
      action: actionMsg,
      time: currentTime,
      isLive: true,
      tag: getStatusTagDisplayName(rawRisk, language)
    });
  }

  // ── 3. Weather Alert ─────────────────────────────────────────────────────
  if (weather) {
    const rain = weather.Rainfall_mm || 0;
    const temp = weather.Temperature_C || 0;
    const humidity = weather["Humidity_%"] || weather.Humidity || 0;
    const isRainy = rain > 10;
    const isHot = temp > 38;

    let weatherMsg;
    let actionMsg;

    if (isRainy) {
      weatherMsg = language === "hi"
        ? `भारी बारिश (${rain}mm) की संभावना है। जल निकासी की व्यवस्था करें।`
        : language === "mr"
        ? `मुसळधार पाऊस (${rain}mm) अपेक्षित आहे. पाण्याचा निचरा योग्य करा.`
        : `Significant rainfall recorded (${rain}mm). Ensure proper field drainage.`;
      actionMsg = t.weatherRainAction;
    } else if (isHot) {
      weatherMsg = language === "hi"
        ? `उच्च तापमान (${temp}°C) दर्ज किया गया है। नमी बनाए रखें।`
        : language === "mr"
        ? `उच्च तापमान (${temp}°C) नोंदवले गेले आहे. उष्णतेपासून पिकाचे रक्षण करा.`
        : `High temperature recorded (${temp}°C). Guard against heat stress.`;
      actionMsg = t.weatherHotAction;
    } else {
      weatherMsg = language === "hi"
        ? `मौसम अनुकूल है (${temp}°C, आर्द्रता ${humidity}%).`
        : language === "mr"
        ? `हवामान अनुकूल आहे (${temp}°C, आर्द्रता ${humidity}%).`
        : `Weather conditions favorable (${temp}°C, Humidity ${humidity}%).`;
      actionMsg = t.weatherGoodAction;
    }

    alerts.push({
      id: "weather-alert",
      category: "weather",
      urgency: isRainy || isHot ? "urgent" : "info",
      tone: isRainy || isHot ? "act" : "good",
      icon: isRainy ? "🌧️" : isHot ? "🌡️" : "🌤️",
      title: t.alertWeatherTitle || "Live Weather Telemetry",
      message: weatherMsg,
      action: actionMsg,
      time: currentTime,
      isLive: true,
      tag: getWeatherConditionName(weather.Condition || "Weather Live", language)
    });
  }

  // ── 4. Crop Stage Alert ──────────────────────────────────────────────────
  if (cropStage && (cropStage.Stage_Action || cropStage.Action)) {
    const localizedCrop = getCropDisplayName(cropStage.Crop || "Crop", language);
    const stageLabel = language === "hi"
      ? `${localizedCrop} विकास अवस्था कार्य`
      : language === "mr"
      ? `${localizedCrop} वाढ अवस्था मार्गदर्शन`
      : `${localizedCrop} Stage Guidance`;

    alerts.push({
      id: "stage-alert",
      category: "stage",
      urgency: "advisory",
      tone: "good",
      icon: <LeafIcon size={20} />,
      title: stageLabel,
      message: getLocalizedAdvisory(cropStage.Stage_Action || cropStage.Action, language),
      action: t.stageAction,
      time: currentTime,
      isLive: false,
      tag: getStatusTagDisplayName(cropStage.Crop_Stage || "Active", language)
    });
  }

  // ── Fertilizer deficiency quick-alert ────────────────────────────────────
  if (fertilizerData?.Deficiencies?.length > 0) {
    const defList = fertilizerData.Deficiencies.slice(0, 2).join(", ");
    alerts.push({
      id: "fertilizer-alert",
      category: "fertilizer",
      urgency: "advisory",
      tone: "act",
      icon: <SparklesIcon size={20} />,
      title: language === "hi"
        ? "पोषक तत्व की कमी"
        : language === "mr"
        ? "पोषण घटकांची कमतरता"
        : "Nutrient Deficiency Detected",
      message: language === "hi"
        ? `मिट्टी में ${defList} की कमी पाई गई है।`
        : language === "mr"
        ? `मातीत ${defList} ची कमतरता आढळली आहे.`
        : `Soil deficiency detected in: ${defList}. View fertilizer card for details.`,
      action: language === "hi"
        ? "उर्वरक सलाह के लिए डैशबोर्ड का उर्वरक कार्ड देखें। मिट्टी परीक्षण के बाद सटीक मात्रा तय करें।"
        : language === "mr"
        ? "डॅशबोर्डवरील खत कार्ड पहा. माती चाचणीनंतर अचूक प्रमाण ठरवा."
        : "Check the Fertilizer Card on your dashboard. Get an accurate dosage after a certified soil test.",
      time: currentTime,
      isLive: false,
      tag: getStatusTagDisplayName("Nutrient Deficit", language)
    });
  }

  // ── Filter logic ─────────────────────────────────────────────────────────
  const filteredAlerts = alerts.filter((a) => {
    if (filter === "all") return true;
    if (filter === "urgent") return a.urgency === "urgent";
    if (filter === "advisory") return a.urgency === "advisory" || a.urgency === "info";
    if (filter === "weather") return a.category === "weather";
    return true;
  });

  const filterTabs = [
    { id: "all",      label: t.alertFilterAll || "All Alerts",   count: alerts.length },
    { id: "urgent",   label: t.alertFilterUrgent || "Urgent",     count: alerts.filter(a => a.urgency === "urgent").length },
    { id: "advisory", label: t.alertFilterAdvisory || "Advisories", count: alerts.filter(a => a.urgency === "advisory" || a.urgency === "info").length },
    { id: "weather",  label: t.alertFilterWeather || "Weather",   count: alerts.filter(a => a.category === "weather").length },
  ];

  return (
    <div className="alerts-view-container">
      <SectionHeader
        title={t.alertsPageTitle || "Farm Advisories & Live Alerts"}
        subtitle={t.alertsPageSubtitle || "Real-time notifications and decision support updates for your farm"}
      />

      {/* Filter Chips */}
      <div className="alert-filter-bar">
        {filterTabs.map((btn) => (
          <button
            key={btn.id}
            type="button"
            className={`alert-filter-btn ${filter === btn.id ? "active" : ""}`}
            onClick={() => setFilter(btn.id)}
          >
            {btn.label}
            <span className="alert-count-pill">{btn.count}</span>
          </button>
        ))}
      </div>

      {/* Alert List or Empty State */}
      {filteredAlerts.length === 0 ? (
        <Card>
          <EmptyState
            icon="🔔"
            title={t.noAlertsTitle || "No Active Advisories"}
            description={t.noAlertsDesc || "All live telemetry parameters are within optimal ranges."}
          />
        </Card>
      ) : (
        <div className="alerts-list">
          {filteredAlerts.map((alert) => {
            const cfg = getAlertTypeConfig(alert.category, alert.urgency);
            return (
              <div
                key={alert.id}
                className={`alert-card-enhanced tone-${alert.tone}`}
                style={{
                  borderLeft: `4px solid ${cfg.border}`,
                  background: cfg.bg,
                }}
              >
                {/* Card Header */}
                <div className="alert-card-header">
                  <div className="alert-title-row">
                    <div
                      className="alert-icon-wrap"
                      style={{ background: cfg.iconBg }}
                    >
                      {alert.icon}
                    </div>
                    <div className="alert-title-group">
                      <h4 className="alert-title">{alert.title}</h4>
                      <div className="alert-meta-row">
                        <span className="alert-time-tag">⏱️ {alert.time}</span>
                        {alert.isLive ? (
                          <span className="alert-live-badge">
                            <span className="alert-live-dot" />
                            {t.liveDataBadge || "Live Data"}
                          </span>
                        ) : (
                          <span className="alert-estimated-badge">
                            {t.estimatedDataBadge || "Estimated"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <StatusPill tone={alert.tone} label={alert.tag} size="sm" />
                </div>

                {/* Main advisory message */}
                <p className="alert-message-text">{alert.message}</p>

                {/* Actionable guidance block */}
                {alert.action && (
                  <ActionBlock action={alert.action} t={t} />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
