import React, { useState } from "react";
import AgrinexaLogo from "./components/common/AgrinexaLogo.jsx";
import { getTranslation } from "./translations";

const LANGUAGES = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    greeting: "Hello, Farmer! 👋",
    desc: "Smart farming made simple",
    icon: "🇬🇧",
    continueText: "Continue in English →",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    greeting: "नमस्ते, किसान! 👋",
    desc: "किसानों के लिए स्मार्ट खेती",
    icon: "🇮🇳",
    continueText: "हिन्दी में आगे बढ़ें →",
  },
  {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    greeting: "नमस्कार, शेतकरी! 👋",
    desc: "शेतकऱ्यांसाठी स्मार्ट शेती",
    icon: "🇮🇳",
    continueText: "मराठीत पुढे जा →",
  },
];

export default function LanguageSelection({ onLanguageSelect, mobile }) {
  const [selected, setSelected] = useState(
    () => localStorage.getItem("agrinexa_language") || "en"
  );
  const [confirming, setConfirming] = useState(false);

  const handleSelect = (code) => {
    setSelected(code);
  };

  const handleConfirm = async () => {
    if (!selected) return;
    setConfirming(true);
    await new Promise((r) => setTimeout(r, 350));
    onLanguageSelect(selected);
  };

  const selectedLang = LANGUAGES.find((l) => l.code === selected) || LANGUAGES[0];

  return (
    <div className="lang-sel-page">
      <div className="lang-card-wrapper">
        <div className="lang-card">

          {/* ── Brand Header (Inside Unified Card) ── */}
          <div className="lang-card-brand">
            <AgrinexaLogo height={52} alt={getTranslation(selected, "brandName")} />
            <div className="lang-card-brand-info">
              <h1 className="lang-card-brand-title">{getTranslation(selected, "brandName")}</h1>
              <p className="lang-card-brand-tagline">{getTranslation(selected, "tagline")}</p>
            </div>
          </div>

          <div className="lang-card-divider" />

          {/* ── Language Selection Header ── */}
          <div className="lang-card-header">
            <div className="lang-icon-badge" aria-hidden="true">🌐</div>
            <h2 className="lang-card-title">Choose Your Language</h2>
            <div className="lang-card-subtitle">अपनी भाषा चुनें • तुमची भाषा निवडा</div>
          </div>

          {/* ── 3 Compact Language Options ── */}
          <div className="lang-options-list" role="radiogroup" aria-label="Choose Your Language">
            {LANGUAGES.map((lang) => {
              const isActive = selected === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`lang-option-row ${isActive ? "selected" : ""}`}
                  onClick={() => handleSelect(lang.code)}
                >
                  <div className="lang-option-flag" aria-hidden="true">{lang.icon}</div>
                  <div className="lang-option-body">
                    <div className="lang-option-names">
                      <span className="lang-option-native">{lang.nativeName}</span>
                      <span className="lang-option-english">({lang.name})</span>
                    </div>
                    <span className="lang-option-desc">{lang.desc}</span>
                  </div>
                  <div className={`lang-option-radio ${isActive ? "checked" : ""}`}>
                    {isActive && <span className="lang-option-check">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* ── Selected Language Greeting Pill ── */}
          {selectedLang && (
            <div className="lang-preview-pill">
              <span className="lang-preview-greeting">{selectedLang.greeting}</span>
              <span className="lang-preview-note">
                App language: <strong>{selectedLang.nativeName}</strong>
              </span>
            </div>
          )}

          {/* ── Continue Button (Inside Unified Card) ── */}
          <button
            type="button"
            className="lang-continue-btn"
            disabled={!selected || confirming}
            onClick={handleConfirm}
          >
            {confirming ? (
              <span className="lang-btn-loader">
                <span className="lang-spinner" />
                Setting up...
              </span>
            ) : (
              selectedLang?.continueText || `Continue in ${selectedLang?.nativeName} →`
            )}
          </button>

        </div>
      </div>
    </div>
  );
}