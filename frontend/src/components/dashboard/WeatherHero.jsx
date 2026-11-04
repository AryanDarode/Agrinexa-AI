import React from "react";
import Card from "../common/Card";
import Skeleton from "../common/Skeleton";
import ErrorState from "../common/ErrorState";
import translations from "../../translations";
import { getWeatherConditionName } from "../../utils/agriculturalI18n";

/* ==========================================================================
   Agrinexa — High-Quality Multi-Tone Weather SVG Icons
   ========================================================================== */

function SunWeatherIcon({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      {/* Radiant sunbeams */}
      <g stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" opacity="0.95">
        <line x1="24" y1="4" x2="24" y2="8" />
        <line x1="24" y1="40" x2="24" y2="44" />
        <line x1="4" y1="24" x2="8" y2="24" />
        <line x1="40" y1="24" x2="44" y2="24" />
        <line x1="9.86" y1="9.86" x2="12.69" y2="12.69" />
        <line x1="35.31" y1="35.31" x2="38.14" y2="38.14" />
        <line x1="9.86" y1="38.14" x2="12.69" y2="35.31" />
        <line x1="35.31" y1="12.69" x2="38.14" y2="9.86" />
      </g>
      {/* Sun Core */}
      <circle cx="24" cy="24" r="11" fill="url(#sunGlow)" />
      <circle cx="21" cy="20.5" r="3.5" fill="#FFFFFF" opacity="0.4" />
    </svg>
  );
}

function CloudSunWeatherIcon({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sunGlowSmall" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="70%" stopColor="#F59E0B" />
        </radialGradient>
        <linearGradient id="cloudGrad" x1="16" y1="18" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
      {/* Sun peaking behind */}
      <circle cx="20" cy="18" r="8" fill="url(#sunGlowSmall)" />
      <line x1="20" y1="6" x2="20" y2="9" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      <line x1="9.5" y1="18" x2="12.5" y2="18" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      <line x1="12" y1="10.5" x2="14.2" y2="12.7" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      {/* Volumetric Cloud */}
      <path
        d="M37 36H18a8 8 0 0 1-2.2-15.7 11 11 0 0 1 20.8-2.8A7 7 0 0 1 37 36Z"
        fill="url(#cloudGrad)"
      />
    </svg>
  );
}

function RainWeatherIcon({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rainCloud" x1="14" y1="12" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <path
        d="M36 29H16a7 7 0 0 1-2-13.7 9.5 9.5 0 0 1 18.2-2.5A6.5 6.5 0 0 1 36 29Z"
        fill="url(#rainCloud)"
      />
      {/* Angled glossy rain streams */}
      <line x1="18" y1="33" x2="15.5" y2="40" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="26" y1="33" x2="23.5" y2="40" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="34" y1="33" x2="31.5" y2="40" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function StormWeatherIcon({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="stormCloud" x1="14" y1="12" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>
      <path
        d="M36 28H16a7 7 0 0 1-2-13.7 9.5 9.5 0 0 1 18.2-2.5A6.5 6.5 0 0 1 36 28Z"
        fill="url(#stormCloud)"
      />
      {/* Lightning Strike */}
      <polygon
        points="25,25 20,33 25,33 22,42 30,31 25,31"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="0.5"
      />
    </svg>
  );
}

function MistWeatherIcon({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" opacity="0.9">
        <line x1="13" y1="16" x2="35" y2="16" />
        <line x1="9" y1="22" x2="39" y2="22" stroke="#F1F5F9" strokeWidth="2.8" />
        <line x1="14" y1="28" x2="34" y2="28" stroke="#CBD5E1" />
        <line x1="11" y1="34" x2="37" y2="34" stroke="#94A3B8" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

/* ==========================================================================
   Main WeatherHero Component
   ========================================================================== */

export default function WeatherHero({
  weather,
  loading,
  error,
  onRetry,
  locationName,
  language = "en"
}) {
  const t = translations[language] || translations.en;

  // Render appropriate vector weather illustration
  const renderWeatherIcon = (condition) => {
    const c = (condition || "").toLowerCase();
    if (c.includes("rain") || c.includes("drizzle") || c.includes("shower")) {
      return <RainWeatherIcon size={52} />;
    }
    if (c.includes("thunder") || c.includes("storm")) {
      return <StormWeatherIcon size={52} />;
    }
    if (c.includes("fog") || c.includes("mist") || c.includes("haze")) {
      return <MistWeatherIcon size={52} />;
    }
    if (c.includes("cloud") || c.includes("overcast")) {
      return <CloudSunWeatherIcon size={52} />;
    }
    return <SunWeatherIcon size={52} />;
  };

  if (loading) {
    return (
      <div className="weather-hero-container">
        <Card variant="hero" className="weather-hero-card">
          <div className="weather-hero-loading">
            <div className="weather-hero-main-skeleton">
              <Skeleton width="82px" height="82px" borderRadius="20px" />
              <div style={{ flex: 1 }}>
                <Skeleton width="130px" height="42px" style={{ marginBottom: "8px" }} />
                <Skeleton width="170px" height="20px" />
              </div>
            </div>
            <div className="weather-metrics-grid">
              <Skeleton height="86px" borderRadius="16px" />
              <Skeleton height="86px" borderRadius="16px" />
              <Skeleton height="86px" borderRadius="16px" />
              <Skeleton height="86px" borderRadius="16px" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="weather-hero-container">
        <Card variant="hero" className="weather-hero-card">
          <ErrorState
            title={t.weatherUnavailable || "Weather Unavailable"}
            message={error || t.weatherUnavailableDescription || "Unable to fetch live weather telemetry."}
            onRetry={onRetry}
            retryLabel={t.retry || "Retry"}
          />
        </Card>
      </div>
    );
  }

  const temp = Math.round(weather.Temperature_C ?? 0);
  const humidity = weather["Humidity_%"] ?? weather.Humidity ?? "--";
  const rainfall = weather.Rainfall_mm ?? weather.Rainfall ?? 0;
  const windSpeed = weather.Wind_Speed_m_s ?? weather.Wind_Speed ?? "--";
  const rawCondition = weather.Condition || "Clear Sky";
  const condition = getWeatherConditionName(rawCondition, language);

  // Labels
  const humidityLabel = language === "hi" ? "नमी" : language === "mr" ? "आर्द्रता" : (t.humidity || "Humidity");
  const rainfallLabel = language === "hi" ? "वर्षा" : language === "mr" ? "पाऊस" : (t.rainfall || "Rainfall");
  const windLabel = language === "hi" ? "हवा की गति" : language === "mr" ? "वाऱ्याचा वेग" : (t.wind || "Wind Speed");
  const suitabilityLabel = language === "hi" ? "कृषि अनुकूलता" : language === "mr" ? "शेती अनुकूलता" : "Farming Suitability";

  // Suitability value calculation
  const getSuitability = () => {
    if (rainfall > 15) {
      return {
        text: language === "hi" ? "सावधानी" : language === "mr" ? "खबरदारी" : "Caution",
        variantClass: "weather-metric-card__badge--caution"
      };
    }
    if (rainfall > 5) {
      return {
        text: language === "hi" ? "नम" : language === "mr" ? "दमट" : "Wet",
        variantClass: "weather-metric-card__badge--wet"
      };
    }
    return {
      text: language === "hi" ? "अनुकूल" : language === "mr" ? "योग्य" : "Favorable",
      variantClass: ""
    };
  };

  const suitability = getSuitability();

  return (
    <div className="weather-hero-container">
      <Card variant="hero" className="weather-hero-card">
        <div className="weather-hero-inner">
          {/* Main Weather Display (Left Section) */}
          <div className="weather-hero-primary">
            <div className="weather-icon-badge" aria-hidden="true">
              {renderWeatherIcon(rawCondition)}
            </div>

            <div className="weather-temp-group">
              <div className="weather-temp-row">
                <span className="weather-temp-val">{temp}</span>
                <span className="weather-temp-unit">°C</span>
              </div>
              <div className="weather-condition-row">
                <span className="weather-condition-text">{condition}</span>
                {locationName && (
                  <span className="weather-location-sub">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{locationName}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 4 Weather Metric Cards (Right Section) */}
          <div className="weather-metrics-grid">
            {/* Card 1: Humidity */}
            <div className="weather-metric-card">
              <div className="weather-metric-card__header">
                <div className="weather-metric-card__icon-wrap" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
                  </svg>
                </div>
                <span className="weather-metric-card__label">{humidityLabel}</span>
              </div>
              <div className="weather-metric-card__value-row">
                <span className="weather-metric-card__val">{humidity}</span>
                <span className="weather-metric-card__unit">%</span>
              </div>
            </div>

            {/* Card 2: Rainfall */}
            <div className="weather-metric-card">
              <div className="weather-metric-card__header">
                <div className="weather-metric-card__icon-wrap" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                    <path d="M8 19v2" />
                    <path d="M12 21v2" />
                    <path d="M16 19v2" />
                  </svg>
                </div>
                <span className="weather-metric-card__label">{rainfallLabel}</span>
              </div>
              <div className="weather-metric-card__value-row">
                <span className="weather-metric-card__val">{rainfall}</span>
                <span className="weather-metric-card__unit">mm</span>
              </div>
            </div>

            {/* Card 3: Wind Speed */}
            <div className="weather-metric-card">
              <div className="weather-metric-card__header">
                <div className="weather-metric-card__icon-wrap" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
                    <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
                    <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
                  </svg>
                </div>
                <span className="weather-metric-card__label">{windLabel}</span>
              </div>
              <div className="weather-metric-card__value-row">
                <span className="weather-metric-card__val">{windSpeed}</span>
                <span className="weather-metric-card__unit">m/s</span>
              </div>
            </div>

            {/* Card 4: Farming Suitability (Refined Mint-Green Accent) */}
            <div className="weather-metric-card weather-metric-card--suitability">
              <div className="weather-metric-card__header">
                <div className="weather-metric-card__icon-wrap" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
                  </svg>
                </div>
                <span className="weather-metric-card__label">{suitabilityLabel}</span>
              </div>
              <div className="weather-metric-card__value-row">
                <span className={`weather-metric-card__badge ${suitability.variantClass}`}>
                  {suitability.text}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
