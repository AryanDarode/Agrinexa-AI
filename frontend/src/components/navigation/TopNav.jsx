import React from "react";
import translations from "../../translations";
import { HouseIcon, SproutIcon, HistoryIcon, BellIcon, BotIcon } from "../common/Icons";
import AgrinexaLogo from "../common/AgrinexaLogo";
import FarmerAvatar from "../common/FarmerAvatar";

export default function TopNav({
  currentTab,
  onTabChange,
  onOpenAI,
  farmerDetails,
  language = "en",
  onLanguageChange,
  unreadAlertsCount = 0,
  onSignOut
}) {
  const t = translations[language] || translations.en;

  const languages = [
    { code: "en", label: "EN", title: "English" },
    { code: "hi", label: "हिं", title: "हिन्दी" },
    { code: "mr", label: "मरा", title: "मराठी" }
  ];

  return (
    <header className="top-nav">
      <div className="top-nav-container">
        {/* Brand & Location */}
        <div className="top-nav-brand-group">
          <button
            type="button"
            className="brand-logo-btn"
            onClick={() => onTabChange?.("dashboard")}
            title={t.brandName || t.appName}
          >
            <AgrinexaLogo height={44} alt={t.brandName || t.appName} style={{ marginRight: "4px" }} />
            <div className="brand-text">
              <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
                <span className="brand-title">{t.brandName || t.appName}</span>
                <span style={{ fontSize: "10px", color: "var(--text-3)", fontWeight: 500, lineHeight: 1 }}>Smarter Farms</span>
              </div>
              <span className="brand-live-pulse" title="System Live"></span>
            </div>
          </button>


        </div>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav-links" aria-label="Main Navigation">
          <button
            type="button"
            className={`nav-link-btn ${currentTab === "dashboard" ? "active" : ""}`}
            onClick={() => onTabChange("dashboard")}
          >
            <span className="nav-icon-circle">
              <HouseIcon size={16} strokeWidth={currentTab === "dashboard" ? 2.2 : 1.8} />
            </span>
            <span>{t.home || "Home"}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === "crops" ? "active" : ""}`}
            onClick={() => onTabChange("crops")}
          >
            <span className="nav-icon-circle">
              <SproutIcon size={16} strokeWidth={currentTab === "crops" ? 2.2 : 1.8} />
            </span>
            <span>{t.recommendedCrops || "Crop Recommendations"}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === "history" ? "active" : ""}`}
            onClick={() => onTabChange("history")}
          >
            <span className="nav-icon-circle">
              <HistoryIcon size={16} strokeWidth={currentTab === "history" ? 2.2 : 1.8} />
            </span>
            <span>{t.farmHistory || "My Farm History"}</span>
          </button>
          <button
            type="button"
            className={`nav-link-btn ${currentTab === "alerts" ? "active" : ""}`}
            onClick={() => onTabChange("alerts")}
          >
            <span className="nav-icon-circle">
              <BellIcon size={16} strokeWidth={currentTab === "alerts" ? 2.2 : 1.8} />
            </span>
            <span>{t.alerts || "Alerts"}</span>
            {unreadAlertsCount > 0 && (
              <span className="nav-badge">{unreadAlertsCount}</span>
            )}
          </button>
        </nav>

        {/* Action Controls */}
        <div className="top-nav-actions">
          {/* AI Assistant Quick Trigger */}
          <button
            type="button"
            className="ai-trigger-btn"
            onClick={onOpenAI}
            aria-label={t.aiAssistant || "AI Assistant"}
            title={t.aiAssistant || "AI Assistant"}
          >
            <BotIcon size={16} />
            <span className="ai-trigger-text">
              {language === "hi" ? "एआई सहायक" : language === "mr" ? "एआय सहाय्यक" : "AI Assistant"}
            </span>
          </button>

          {/* Language Switcher */}
          <div className="lang-switcher" role="group" aria-label="Select Language">
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`lang-btn ${language === l.code ? "active" : ""}`}
                onClick={() => onLanguageChange(l.code)}
                title={l.title}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Profile Quick Button */}
          <button
            type="button"
            className={`profile-nav-btn ${currentTab === "profile" ? "active" : ""}`}
            onClick={() => onTabChange("profile")}
            aria-label={
              language === "hi"
                ? "किसान प्रोफ़ाइल"
                : language === "mr"
                ? "शेतकरी प्रोफाइल"
                : "Farmer Profile"
            }
            title={farmerDetails?.farmerName || "Farmer Profile"}
          >
            <FarmerAvatar
              farmerDetails={farmerDetails}
              size={30}
              language={language}
              style={{ border: currentTab === "profile" ? "2px solid #168653" : "2px solid #A7F3D0" }}
            />
            {farmerDetails?.farmerName && (
              <span className="profile-nav-name">{farmerDetails.farmerName.split(" ")[0]}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
