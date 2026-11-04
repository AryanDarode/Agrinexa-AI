import CropIcon from "../common/CropIcon";
/**
 * Agrinexa — Next Crop & Soil Recovery Advisor Panel
 * ====================================================
 * Displays rotation-aware crop recommendations based on
 * the previous crop cycle. Integrates with the existing
 * Farming History module.
 *
 * HONEST DISCLAIMERS (displayed in UI):
 *  - Soil values are REGIONAL ESTIMATES, not lab tests.
 *  - Nutrient depletion is an AGRONOMIC GENERALISATION.
 *  - Scores are relative suitability, not yield probability.
 *  - A certified soil test is always recommended before fertilizer use.
 */

import React, { useState, useEffect, useCallback } from "react";
import translations from "../../translations";
import { apiFetch } from "../../utils/apiConfig";
import { handleCropImageError, DEFAULT_CROP_IMAGE } from "../crops/cropImageMap";

// ============================================================================
// CROP EMOJIS & FALLBACKS
// ============================================================================
const CROP_EMOJIS = {
  Soybean: "🌱", Soyabean: "🌱", Cotton: "🌿", "Cotton(lint)": "🌿",
  Rice: "🌾", Wheat: "🌾", Sugarcane: "🎋", Maize: "🌽",
  Chickpea: "🧆", Jowar: "🌾", Bajra: "🌾", Groundnut: "🥜",
  Tur: "🌱", "Arhar/Tur": "🌱", Onion: "🧅", Turmeric: "🫚",
  Moong: "🌿", "Moong(Green Gram)": "🌿", Urad: "🌿",
  Gram: "🌿", Masoor: "🌿", Ginger: "🌿", Sunflower: "🌻",
  Safflower: "🌼", Linseed: "🌾", Mustard: "🌼", "Rapeseed &Mustard": "🌼",
  default: "🌿"
};

const getCropEmoji = (crop) => CROP_EMOJIS[crop] || CROP_EMOJIS.default;

const RANK_LABELS = ["rank1Label", "rank2Label", "rank3Label", "rank4Label"];

const DEMAND_COLORS = {
  High:   { bg: "var(--color-error-soft, #fee2e2)",   text: "var(--color-error, #dc2626)",   icon: "⬆️" },
  Medium: { bg: "var(--color-warning-soft, #fef3c7)", text: "var(--color-warning, #d97706)", icon: "➡️" },
  Low:    { bg: "var(--color-success-soft, #dcfce7)", text: "var(--color-success, #16a34a)", icon: "⬇️" },
};

const SEASON_OPTIONS = ["Kharif", "Rabi", "Summer"];

// ============================================================================
// SCORE BAR
// ============================================================================
function ScoreBar({ label, value, max = 100, color = "var(--color-primary, #2e7d32)" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div style={{ marginBottom: "6px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--color-text-secondary, #666)", marginBottom: "3px" }}>
        <span>{label}</span>
        <span style={{ fontWeight: 600, color }}>{Math.round(value)}</span>
      </div>
      <div style={{ height: "6px", background: "var(--color-surface-2, #f1f5f9)", borderRadius: "4px", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: "4px", transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

// ============================================================================
// DEMAND BADGE
// ============================================================================
function DemandBadge({ level, t }) {
  const style = DEMAND_COLORS[level] || DEMAND_COLORS.Medium;
  const labelKey = level === "High" ? "highDemand" : level === "Low" ? "lowDemand" : "mediumDemand";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "3px",
      background: style.bg, color: style.text,
      padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600
    }}>
      {style.icon} {t[labelKey] || level}
    </span>
  );
}

// ============================================================================
// EVIDENCE SOURCE BADGE
// ============================================================================
function EvidenceBadge({ source, label, t }) {
  let bg = "#f1f5f9";
  let color = "#475569";
  let icon = "📊";
  let text = label || t.evidenceSourceDistrict || "District Records";

  if (source === "district_history") {
    bg = "#ecfdf5";
    color = "#047857";
    icon = "🏛️";
    text = t.evidenceSourceDistrict || "Local District Records";
  } else if (source === "regional_history") {
    bg = "#eff6ff";
    color = "#1d4ed8";
    icon = "🗺️";
    text = t.evidenceSourceRegional || "Maharashtra Regional Records";
  } else if (source === "agronomic_rules") {
    bg = "#fef3c7";
    color = "#b45309";
    icon = "📜";
    text = t.evidenceSourceAgronomic || "Agronomic Rotation Rules";
  }

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "4px",
      background: bg, color, padding: "3px 8px", borderRadius: "6px",
      fontSize: "11px", fontWeight: 600, border: `1px solid ${color}30`
    }}>
      <span>{icon}</span> {text}
    </span>
  );
}

// ============================================================================
// RECOMMENDATION CARD
// ============================================================================
function RecommendationCard({ rec, rank, t, onPlanCrop, language, isAlternative = false }) {
  const [expanded, setExpanded] = useState(rank === 1 && !isAlternative);
  const [planning, setPlanning] = useState(false);
  const rankLabel = isAlternative
    ? `${rank}`
    : (t[RANK_LABELS[rank - 1]] || `${rank}`);
  const rotBoost = rec.rotation_adjustment;
  const hasBoost = rotBoost !== 0;
  const nutrient = rec.nutrient_assessment || {};
  const concerns = nutrient.estimated_nutrient_concerns || [];
  const positive = nutrient.positive_soil_factors || [];
  const nextNeeds = nutrient.next_crop_nutrient_needs;
  const benefits = rec.rotation_benefits || [];
  const risks = rec.rotation_risks || [];
  const missingFactors = rec.missing_factors || [];

  return (
    <div style={{
      background: rank === 1 && !isAlternative ? "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" : "var(--color-surface, #fff)",
      border: `2px solid ${rank === 1 && !isAlternative ? "var(--color-success, #16a34a)" : "var(--color-border, #e2e8f0)"}`,
      borderRadius: "16px", marginBottom: "14px", overflow: "hidden",
      boxShadow: rank === 1 && !isAlternative ? "0 4px 20px rgba(22,163,74,0.12)" : "0 2px 8px rgba(0,0,0,0.04)"
    }}>
      {/* Header */}
      <div
        style={{ padding: "16px", cursor: "pointer", display: "flex", alignItems: "flex-start", gap: "12px" }}
        onClick={() => setExpanded(e => !e)}
        role="button" tabIndex={0}
        onKeyDown={e => e.key === "Enter" && setExpanded(v => !v)}
      >
        {/* Crop Image Thumbnail */}
        <div style={{
          minWidth: "56px", width: "56px", height: "56px", borderRadius: "12px",
          background: "var(--color-surface-2, #f1f5f9)", overflow: "hidden", position: "relative",
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "1px solid var(--color-border, #e2e8f0)"
        }}>
          {rec.crop_image ? (
            <img
              src={rec.crop_image}
              alt={rec.crop}
              onError={handleCropImageError}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <CropIcon crop={rec.crop} size={36} />
          )}
          <span style={{
            position: "absolute", top: 4, left: 4, minWidth: "22px", height: "22px", padding: "0 4px",
            background: "#F4C95D", color: "#124B35", border: "1.5px solid #FFFFFF", borderRadius: "9999px",
            fontSize: "11px", fontWeight: 700,
            display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 1,
            boxShadow: "0 2px 5px rgba(0,0,0,0.18)", boxSizing: "border-box"
          }}>
            {rank}
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
            <span style={{
              fontSize: "11px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase",
              background: rank === 1 && !isAlternative ? "var(--color-success, #16a34a)" : "var(--color-surface-2, #f1f5f9)",
              color: rank === 1 && !isAlternative ? "#fff" : "var(--color-text-secondary, #666)",
              padding: "2px 8px", borderRadius: "99px"
            }}>{rankLabel}</span>
            <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "var(--color-text-primary, #1e293b)" }}>
              {rec.crop}
            </h3>
            <span style={{ fontSize: "11px", color: "var(--color-text-secondary, #666)", background: "var(--color-surface-2, #f1f5f9)", padding: "2px 8px", borderRadius: "99px" }}>
              {rec.crop_family}
            </span>
          </div>

          {/* Evidence pill */}
          <div style={{ marginTop: "4px", marginBottom: "6px" }}>
            <EvidenceBadge source={rec.evidence_source} label={rec.evidence_source_label} t={t} />
          </div>

          {/* Score bars */}
          <div style={{ marginTop: "8px" }}>
            <ScoreBar label={t.baseScoreLabel || "Regional Suitability"} value={rec.base_suitability_score} color="var(--color-primary-light, #4ade80)" />
            <ScoreBar label={t.rotationScoreLabel || "Rotation-Adjusted Score"} value={rec.final_score} color={rank === 1 && !isAlternative ? "var(--color-success, #16a34a)" : "var(--color-primary, #2e7d32)"} />
          </div>

          {/* Rotation adjustment chip */}
          {hasBoost && (
            <div style={{
              marginTop: "6px", display: "inline-flex", alignItems: "center", gap: "4px",
              fontSize: "11px", fontWeight: 600,
              color: rotBoost > 0 ? "var(--color-success, #16a34a)" : "var(--color-error, #dc2626)",
              background: rotBoost > 0 ? "#f0fdf4" : "#fef2f2",
              padding: "2px 8px", borderRadius: "6px"
            }}>
              <span>{rotBoost > 0 ? "▲ +" : "▼ "}</span>
              <span>{rotBoost} {t.rotationAdjLabel || "Rotation Adjustment"} ({rec.rotation_rule_type})</span>
            </div>
          )}
        </div>

        {/* Expand toggle */}
        <div style={{ fontSize: "16px", color: "var(--color-text-secondary, #666)", alignSelf: "center", paddingLeft: "4px" }}>
          {expanded ? "▲" : "▼"}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{
          borderTop: "1px solid var(--color-border, #e2e8f0)",
          padding: "16px",
          background: "var(--color-surface, #fff)"
        }}>
          {/* Why this crop rationale */}
          <div style={{
            background: "var(--color-surface-2, #f8fafc)",
            borderRadius: "10px", padding: "12px", marginBottom: "12px",
            borderLeft: "4px solid var(--color-primary, #2e7d32)"
          }}>
            <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-secondary, #64748b)", marginBottom: "4px" }}>
              💡 {t.rotationReasonLabel || "Why this crop?"}
            </div>
            <p style={{ margin: 0, fontSize: "13px", color: "var(--color-text-primary, #1e293b)", lineHeight: 1.5 }}>
              {rec.rotation_reason}
            </p>
          </div>

          {/* Sowing window & Agro-climate */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
            <div style={{ background: "var(--color-surface-2, #f8fafc)", borderRadius: "8px", padding: "10px" }}>
              <div style={{ fontSize: "10px", color: "var(--color-text-secondary, #64748b)", fontWeight: 600, marginBottom: "2px" }}>
                📅 {t.sowingWindowLabel || "Sowing Window"}
              </div>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-text-primary, #1e293b)" }}>
                {rec.sowing_window}
              </div>
            </div>
            <div style={{ background: "var(--color-surface-2, #f8fafc)", borderRadius: "8px", padding: "10px" }}>
              <div style={{ fontSize: "10px", color: "var(--color-text-secondary, #64748b)", fontWeight: 600, marginBottom: "2px" }}>
                🎯 {t.confidenceLabel || "Confidence Level"}
              </div>
              <div style={{ fontSize: "12px", fontWeight: 700, color: rec.confidence_level === "High" ? "#047857" : "#b45309" }}>
                {rec.confidence_level}
              </div>
            </div>
          </div>

          {/* Agronomic Benefits & Risks */}
          {(benefits.length > 0 || risks.length > 0) && (
            <div style={{ marginBottom: "14px" }}>
              {benefits.length > 0 && (
                <div style={{ marginBottom: "8px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "10px", padding: "12px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#166534", marginBottom: "6px" }}>
                    🌱 {t.rotationBenefitsLabel || "Agronomic Benefits"}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: "18px" }}>
                    {benefits.map((b, i) => (
                      <li key={i} style={{ fontSize: "12px", color: "#14532d", lineHeight: 1.5, marginBottom: "3px" }}>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {risks.length > 0 && (
                <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: "10px", padding: "12px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400e", marginBottom: "6px" }}>
                    ⚠️ {t.rotationRisksLabel || "Potential Risks & Watchouts"}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: "18px" }}>
                    {risks.map((r, i) => (
                      <li key={i} style={{ fontSize: "12px", color: "#78350f", lineHeight: 1.5, marginBottom: "3px" }}>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Missing data factors */}
          {missingFactors.length > 0 && (
            <div style={{ background: "#fffbeb", border: "1px solid #fef3c7", borderRadius: "8px", padding: "10px", marginBottom: "12px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, color: "#b45309", marginBottom: "4px" }}>
                ℹ️ {t.missingFactorsLabel || "Information that could refine this recommendation"}:
              </div>
              <ul style={{ margin: 0, paddingLeft: "18px" }}>
                {missingFactors.map((mf, i) => (
                  <li key={i} style={{ fontSize: "11px", color: "#92400e", lineHeight: 1.4 }}>
                    {mf}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Nutrient Assessment Drawer */}
          <div style={{ borderTop: "1px dashed var(--color-border, #e2e8f0)", paddingTop: "12px", marginBottom: "14px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--color-text-primary, #1e293b)", marginBottom: "8px" }}>
              🧪 {t.nutrientAssessmentTitle || "Soil Nutrient Assessment"}
            </div>

            {/* Measured vs Estimated disclaimer */}
            <div style={{ background: "var(--color-surface-2, #f8fafc)", borderRadius: "8px", padding: "8px 10px", marginBottom: "10px", fontSize: "11px", color: "var(--color-text-secondary, #64748b)" }}>
              <div style={{ fontWeight: 600, color: "#0f172a", marginBottom: "2px" }}>
                📋 {t.measuredDeficienciesTitle || "Measured Soil Deficiencies (Laboratory Tests)"}:
              </div>
              <div>{t.noLabTestData || "No laboratory soil test recorded for this plot. Values shown below are regional agronomic depletion estimates."}</div>
            </div>

            {/* Concerns */}
            {concerns.length > 0 && (
              <div style={{ marginBottom: "8px" }}>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--color-warning, #d97706)", marginBottom: "6px" }}>
                  ⚠️ {t.estimatedConcernsLabel || "Estimated Nutrient Concerns After Previous Crop"}
                </div>
                {concerns.map((c, i) => (
                  <div key={i} style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "8px", padding: "10px", marginBottom: "6px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, fontSize: "12px", color: "#92400e" }}>{c.nutrient}</span>
                      <span style={{ fontSize: "10px", background: "#fef3c7", color: "#b45309", padding: "1px 6px", borderRadius: "99px", fontWeight: 600 }}>
                        {c.concern_level}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: "12px", color: "#78350f", lineHeight: 1.5 }}>{c.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Positive factors */}
            {positive.length > 0 && (
              <div style={{ marginBottom: "8px" }}>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--color-success, #16a34a)", marginBottom: "6px" }}>
                  ✅ {t.positiveFactorsLabel || "Positive Soil Factors"}
                </div>
                {positive.map((p, i) => (
                  <div key={i} style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "10px", marginBottom: "6px" }}>
                    <p style={{ margin: 0, fontSize: "12px", color: "#15803d", lineHeight: 1.5 }}>{p}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Next crop nutrient needs */}
            {nextNeeds && (
              <div style={{ background: "var(--color-surface-2, #f8fafc)", borderRadius: "10px", padding: "12px" }}>
                <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--color-text-secondary, #64748b)", marginBottom: "8px" }}>
                  📊 {t.nextCropNeedsLabel || "This Crop's Nutrient Needs"}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "8px" }}>
                  {[["N", nextNeeds.N_requirement], ["P", nextNeeds.P_requirement], ["K", nextNeeds.K_requirement]].map(([el, lvl]) => (
                    <div key={el} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--color-text-primary, #1e293b)", marginBottom: "4px" }}>{el}</div>
                      <DemandBadge level={lvl} t={t} />
                    </div>
                  ))}
                </div>
                {nextNeeds.agronomic_notes && (
                  <p style={{ margin: 0, fontSize: "11px", color: "var(--color-text-secondary, #64748b)", lineHeight: 1.5, fontStyle: "italic" }}>
                    {nextNeeds.agronomic_notes}
                  </p>
                )}
              </div>
            )}

            {/* Soil test reminder */}
            <div style={{ marginTop: "10px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "10px", padding: "10px" }}>
              <div style={{ fontSize: "12px", fontWeight: 600, color: "#1d4ed8", marginBottom: "4px" }}>
                🔬 {t.soilTestReminderLabel || "Soil Test Recommended"}
              </div>
              <p style={{ margin: 0, fontSize: "11px", color: "#1e40af", lineHeight: 1.5 }}>
                {t.soilTestReminderText}
              </p>
            </div>
          </div>

          {/* Plan this crop button */}
          <button
            disabled={planning}
            onClick={async () => {
              setPlanning(true);
              try {
                await onPlanCrop(rec.crop, rec.target_season);
              } finally {
                setPlanning(false);
              }
            }}
            style={{
              width: "100%", padding: "12px", borderRadius: "12px", border: "none",
              background: rank === 1 && !isAlternative ? "var(--color-success, #16a34a)" : "var(--color-primary, #2e7d32)",
              color: "#fff", fontSize: "14px", fontWeight: 700,
              cursor: planning ? "not-allowed" : "pointer",
              opacity: planning ? 0.75 : 1,
              transition: "opacity 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
            }}
            onMouseEnter={e => { if (!planning) e.currentTarget.style.opacity = "0.88"; }}
            onMouseLeave={e => { if (!planning) e.currentTarget.style.opacity = "1"; }}
          >
            {planning ? `⏳ ${t.planningBtn || "Planning..."}` : `🌱 ${t.plantThisCropBtn || "Plan This Crop"}`}
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN PANEL COMPONENT
// ============================================================================
export default function NextCropAdvisorPanel({
  farmerId,
  journeyId,       // optional — if null, uses latest cycle
  language = "en",
  onPlanCrop,      // (cropName, season) => void
  style = {}
}) {
  const t = translations[language] || translations.en;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState("");
  const [seasonDraft, setSeasonDraft] = useState("");
  const [showChecklist, setShowChecklist] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);

  const fetchAdvice = useCallback(async (season) => {
    if (!farmerId) return;
    setLoading(true);
    setError(null);
    try {
      const seasonParam = season ? `&next_season=${encodeURIComponent(season)}` : "";
      const url = journeyId
        ? `/api/rotation-advisor/${farmerId}/journey/${journeyId}?top_n=3${seasonParam}`
        : `/api/rotation-advisor/${farmerId}?top_n=3${seasonParam}`;
      const res = await apiFetch(url);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Server error (${res.status})`);
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message || t.advisorErrorText || "Could not load recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [farmerId, journeyId, t.advisorErrorText]);

  useEffect(() => {
    fetchAdvice(selectedSeason);
  }, [fetchAdvice, selectedSeason]);

  const handleSeasonChange = () => {
    setSelectedSeason(seasonDraft);
  };

  // ── Loading state ──
  if (loading) {
    return (
      <div style={{ padding: "28px", textAlign: "center", ...style }}>
        <div style={{ fontSize: "32px", marginBottom: "12px", animation: "spin 1.5s linear infinite" }}>🌱</div>
        <p style={{ color: "var(--color-text-secondary, #64748b)", fontSize: "14px", fontWeight: 600 }}>
          {t.advisorLoadingText || "Analysing crop history and rotation rules..."}
        </p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Recoverable Error State ──
  if (error) {
    return (
      <div style={{ padding: "20px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", ...style }}>
        <p style={{ margin: 0, color: "#dc2626", fontSize: "14px", fontWeight: 600 }}>⚠️ {error}</p>
        <p style={{ margin: "6px 0 0", color: "#7f1d1d", fontSize: "12px" }}>
          We encountered an issue communicating with the recommendation engine. Check your connection or try again.
        </p>
        <button onClick={() => fetchAdvice(selectedSeason)} style={{
          marginTop: "12px", padding: "8px 18px", borderRadius: "8px", border: "1px solid #dc2626",
          background: "#fff", color: "#dc2626", cursor: "pointer", fontSize: "13px", fontWeight: 600
        }}>↩ Retry</button>
      </div>
    );
  }

  // ── No history ──
  if (!data || data.status === "no_history") {
    return (
      <div style={{ padding: "24px", textAlign: "center", background: "var(--color-surface-2, #f8fafc)", borderRadius: "16px", ...style }}>
        <div style={{ fontSize: "40px", marginBottom: "10px" }}>🌾</div>
        <p style={{ color: "var(--color-text-secondary, #64748b)", fontSize: "14px", lineHeight: 1.6 }}>
          {t.noHistoryForAdvisor || "Complete at least one crop cycle to get rotation advice."}
        </p>
      </div>
    );
  }

  const recs = data.recommendations || [];
  const alternatives = data.alternatives || [];
  const prevCycle = data.previous_cycle || {};
  const checklist = data.pre_sowing_checklist || [];
  const missingData = data.missing_data || [];
  const confidence = data.confidence || "";

  return (
    <div style={{ ...style }}>

      {/* ── Header ── */}
      <div style={{
        background: "linear-gradient(135deg, #052e16 0%, #14532d 60%, #166534 100%)",
        borderRadius: "16px", padding: "20px", marginBottom: "16px", color: "#fff"
      }}>
        <div style={{ fontSize: "22px", marginBottom: "6px" }}>🔄</div>
        <h2 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: 800 }}>{t.nextCropAdvisorTitle}</h2>
        <p style={{ margin: 0, fontSize: "13px", opacity: 0.85, lineHeight: 1.5 }}>{t.nextCropAdvisorSubtitle}</p>
      </div>

      {/* ── Provisional Advisory Notice (Pre-Harvest Planning) ── */}
      {data.is_provisional && (
        <div style={{
          background: "#fffbeb", border: "1px solid #fde68a",
          borderRadius: "14px", padding: "14px", marginBottom: "16px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
            <span style={{ fontSize: "16px" }}>⏳</span>
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#92400e" }}>
              {t.provisionalNoticeTitle || "Provisional Advisory (Pre-Harvest Planning)"}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: "12px", color: "#78350f", lineHeight: 1.5 }}>
            {data.provisional_notice || t.provisionalNoticeBody || "Your current crop is still in the field. These recommendations help you plan ahead. Nutrient recovery estimates will refine once actual harvest and yield are recorded."}
          </p>
        </div>
      )}

      {/* ── Previous cycle summary ── */}
      <div style={{
        background: "var(--color-surface, #fff)", border: "1px solid var(--color-border, #e2e8f0)",
        borderRadius: "14px", padding: "14px", marginBottom: "14px",
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px"
      }}>
        <div>
          <div style={{ fontSize: "11px", color: "var(--color-text-secondary, #64748b)", marginBottom: "3px" }}>
            {t.previousCropLabel}
          </div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--color-text-primary, #1e293b)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><CropIcon crop={prevCycle.crop_name} size={22} /><span>{prevCycle.crop_name || "—"}</span></span>
          </div>
          <div style={{ fontSize: "12px", color: "var(--color-text-secondary, #64748b)" }}>
            {prevCycle.crop_family}
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "var(--color-text-secondary, #64748b)", marginBottom: "3px" }}>
            {t.previousSeasonLabel}
          </div>
          <div style={{ fontSize: "15px", fontWeight: 600, color: "var(--color-text-primary, #1e293b)" }}>
            {prevCycle.season || "—"}
          </div>
          <div style={{ fontSize: "12px", marginTop: "2px" }}>
            {prevCycle.is_harvest_confirmed
              ? <span style={{ color: "var(--color-success, #16a34a)", fontWeight: 600 }}>✅ {t.harvestConfirmedLabel || "Harvest Confirmed"}</span>
              : <span style={{ color: "var(--color-warning, #d97706)", fontWeight: 600 }}>⏳ {t.harvestNotConfirmedLabel || "Not Yet Harvested"}</span>
            }
          </div>
        </div>
      </div>

      {/* ── Season selector ── */}
      <div style={{
        background: "var(--color-surface, #fff)", border: "1px solid var(--color-border, #e2e8f0)",
        borderRadius: "12px", padding: "12px", marginBottom: "16px",
        display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap"
      }}>
        <span style={{ fontSize: "12px", color: "var(--color-text-secondary, #64748b)", fontWeight: 600 }}>
          📅 {t.targetSeasonLabel}: <strong style={{ color: "var(--color-text-primary, #1e293b)" }}>{data.target_season}</strong>
        </span>
        <div style={{ marginLeft: "auto", display: "flex", gap: "8px", alignItems: "center" }}>
          <select
            value={seasonDraft}
            onChange={e => setSeasonDraft(e.target.value)}
            style={{
              padding: "6px 10px", borderRadius: "8px", border: "1px solid var(--color-border, #e2e8f0)",
              fontSize: "12px", background: "var(--color-surface-2, #f8fafc)", cursor: "pointer"
            }}
          >
            <option value="">{t.changeSeasonLabel || "Change season"}</option>
            {SEASON_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {seasonDraft && seasonDraft !== data.target_season && (
            <button
              onClick={handleSeasonChange}
              style={{
                padding: "6px 12px", borderRadius: "8px", border: "none",
                background: "var(--color-primary, #2e7d32)", color: "#fff",
                fontSize: "12px", fontWeight: 600, cursor: "pointer"
              }}
            >↻</button>
          )}
        </div>
      </div>

      {/* ── Recommendations List ── */}
      {recs.length > 0 ? (
        <div>
          {recs.map((rec) => (
            <RecommendationCard
              key={rec.crop}
              rec={rec}
              rank={rec.rank}
              t={t}
              language={language}
              onPlanCrop={(crop, season) => onPlanCrop && onPlanCrop(crop, season)}
            />
          ))}

          {/* ── Alternative Candidates Section ── */}
          {alternatives.length > 0 && (
            <div style={{ marginTop: "12px", marginBottom: "16px" }}>
              <button
                onClick={() => setShowAlternatives(v => !v)}
                style={{
                  width: "100%", padding: "10px", borderRadius: "10px",
                  border: "1px dashed var(--color-border, #cbd5e1)",
                  background: "var(--color-surface, #fff)", color: "var(--color-primary, #2e7d32)",
                  fontSize: "13px", fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                }}
              >
                <span>{showAlternatives ? "▲" : "▼"}</span>
                <span>
                  {showAlternatives
                    ? (t.hideAlternativesBtn || "Hide Alternative Crops")
                    : `${t.showAlternativesBtn || "View Alternative Crops"} (${alternatives.length})`}
                </span>
              </button>

              {showAlternatives && (
                <div style={{ marginTop: "12px" }}>
                  {alternatives.map((alt) => (
                    <RecommendationCard
                      key={alt.crop}
                      rec={alt}
                      rank={alt.rank}
                      t={t}
                      language={language}
                      isAlternative={true}
                      onPlanCrop={(crop, season) => onPlanCrop && onPlanCrop(crop, season)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Informative Empty State */
        <div style={{
          padding: "24px", textAlign: "center", background: "var(--color-surface-2, #f8fafc)",
          border: "1px solid var(--color-border, #e2e8f0)", borderRadius: "14px", marginBottom: "16px"
        }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>🌾</div>
          <h4 style={{ margin: "0 0 6px", fontSize: "15px", color: "var(--color-text-primary, #1e293b)" }}>
            {t.noRecommendationsFound || "No suitable crop candidates identified for this season."}
          </h4>
          <p style={{ margin: 0, color: "var(--color-text-secondary, #64748b)", fontSize: "13px", lineHeight: 1.5 }}>
            {data.message || "Try selecting a different target season (such as Kharif or Rabi) using the season selector above."}
          </p>
        </div>
      )}

      {/* ── Confidence & Evidence ── */}
      {confidence && (
        <div style={{ background: "var(--color-surface-2, #f8fafc)", borderRadius: "12px", padding: "12px", marginBottom: "14px" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-secondary, #64748b)", marginBottom: "6px" }}>
            📊 {t.confidenceLabel || "Recommendation Confidence"}
          </div>
          <p style={{ margin: 0, fontSize: "12px", color: "var(--color-text-primary, #1e293b)", lineHeight: 1.6 }}>{confidence}</p>

          {missingData.length > 0 && (
            <div style={{ marginTop: "8px" }}>
              <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--color-warning, #d97706)", marginBottom: "4px" }}>
                ℹ️ {t.missingDataLabel || "Missing Data"}:
              </div>
              <ul style={{ margin: 0, paddingLeft: "18px" }}>
                {missingData.map((m, i) => (
                  <li key={i} style={{ fontSize: "12px", color: "#92400e", lineHeight: 1.6 }}>{m}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* ── Pre-sowing checklist ── */}
      {checklist.length > 0 && (
        <div style={{ marginBottom: "14px" }}>
          <button
            onClick={() => setShowChecklist(v => !v)}
            style={{
              width: "100%", padding: "12px 16px", borderRadius: "12px",
              border: "1px solid var(--color-border, #e2e8f0)",
              background: "var(--color-surface, #fff)", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              fontSize: "13px", fontWeight: 600, color: "var(--color-text-primary, #1e293b)"
            }}
          >
            <span>📋 {t.preSowingChecklistTitle || "Pre-Sowing Checklist"} ({checklist.length})</span>
            <span>{showChecklist ? "▲" : "▼"}</span>
          </button>

          {showChecklist && (
            <div style={{ marginTop: "10px", background: "var(--color-surface, #fff)", border: "1px solid var(--color-border, #e2e8f0)", borderRadius: "12px", padding: "14px" }}>
              {checklist.map((item, i) => (
                <div key={i} style={{
                  paddingBottom: i < checklist.length - 1 ? "12px" : 0,
                  marginBottom: i < checklist.length - 1 ? "12px" : 0,
                  borderBottom: i < checklist.length - 1 ? "1px solid var(--color-border, #f1f5f9)" : "none"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <span style={{ fontWeight: 700, fontSize: "13px", color: "var(--color-text-primary, #1e293b)" }}>
                      {i + 1}. {item.item}
                    </span>
                    <span style={{
                      fontSize: "10px", fontWeight: 700, padding: "2px 6px", borderRadius: "99px",
                      background: item.priority === "High" ? "#fee2e2" : "#fef3c7",
                      color: item.priority === "High" ? "#dc2626" : "#d97706"
                    }}>
                      {item.priority}
                    </span>
                  </div>
                  <p style={{ margin: "0 0 4px", fontSize: "12px", color: "var(--color-text-secondary, #64748b)", lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                  <div style={{ fontSize: "11px", color: "var(--color-text-secondary, #94a3b8)" }}>
                    ⏰ {item.timing}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Disclaimers footer ── */}
      <div style={{
        background: "var(--color-surface-2, #f8fafc)", border: "1px solid var(--color-border, #e2e8f0)",
        borderRadius: "12px", padding: "12px", fontSize: "11px", color: "var(--color-text-secondary, #94a3b8)", lineHeight: 1.6
      }}>
        <strong style={{ color: "var(--color-text-secondary, #64748b)" }}>{t.advisorDisclaimerTitle || "Important Notice"}: </strong>
        {t.advisorDisclaimerText || "Recommendations are based on regional historical data, agronomic rotation rules, and estimated soil profiles — not lab-tested measurements. Consult your local Agriculture Extension Officer before sowing."}
      </div>

    </div>
  );
}
