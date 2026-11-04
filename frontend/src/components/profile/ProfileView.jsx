import React, { useState, useEffect } from "react";
import translations from "../../translations";
import {
  UserIcon,
  MapPinIcon,
  CalendarIcon,
  EditIcon,
  XIcon,
  CheckIcon,
  LeafIcon,
  LogOutIcon,
  GlobeIcon,
  SunIcon,
  SettingsIcon,
  ChevronRightIcon
} from "../common/Icons";
import FarmLocationPicker from "../common/FarmLocationPicker";
import { CROP_NAME_TRANSLATIONS } from "../crops/journeyTranslations";
import { apiFetch } from "../../utils/apiConfig";

/**
 * Localized crop name resolver using official agricultural terms
 */
export function getCropDisplayName(cropName, language) {
  if (!cropName) return "";
  if (language === "en") return cropName;
  const trimmed = cropName.trim().toLowerCase();
  const matchKey = Object.keys(CROP_NAME_TRANSLATIONS).find(
    (k) => k.toLowerCase() === trimmed
  );
  if (matchKey && CROP_NAME_TRANSLATIONS[matchKey][language]) {
    return CROP_NAME_TRANSLATIONS[matchKey][language];
  }
  return cropName;
}

/**
 * Localized season name resolver
 */
export function getSeasonDisplayName(seasonName, t) {
  if (!seasonName) return "";
  const lower = seasonName.toLowerCase();
  if (lower.includes("kharif")) return t.kharifSeason || "Kharif";
  if (lower.includes("rabi")) return t.rabiSeason || "Rabi";
  if (lower.includes("summer")) return t.summerSeason || "Summer";
  if (lower.includes("whole") || lower.includes("year")) return t.wholeYearSeason || "Whole Year";
  if (lower.includes("not sure") || lower.includes("sure")) return t.notSureSeason || "Not sure yet";
  return seasonName;
}

/**
 * Format Sowing Date safely for clean display (DD/MM/YYYY)
 */
function formatSowingDate(dateStr, isPlanMode, t, language) {
  if (isPlanMode) {
    return (
      t.notSetPlanningVal ||
      (language === "mr"
        ? "लागू नाही (नियोजन)"
        : language === "hi"
        ? "लागू नहीं (नियोजन)"
        : "Not Set (Planning)")
    );
  }
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

/**
 * Extract clean farmer initials for avatar fallback
 */
function getFarmerInitials(name) {
  if (!name || typeof name !== "string") return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

export default function ProfileView({
  farmerDetails,
  language = "en",
  onLanguageChange,
  onProfileUpdated,
  onTransitionToSown,
  onSignOut
}) {
  const t = translations[language] || translations.en;
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Avatar source state with graceful local fallback
  const customPhoto =
    farmerDetails?.avatarUrl ||
    farmerDetails?.photoUrl ||
    farmerDetails?.profilePhoto;
  const [avatarSrc, setAvatarSrc] = useState(
    customPhoto || "/images/default-farmer-avatar.jpg"
  );
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  useEffect(() => {
    const photo =
      farmerDetails?.avatarUrl ||
      farmerDetails?.photoUrl ||
      farmerDetails?.profilePhoto;
    setAvatarSrc(photo || "/images/default-farmer-avatar.jpg");
    setAvatarLoadFailed(false);
  }, [farmerDetails?.avatarUrl, farmerDetails?.photoUrl, farmerDetails?.profilePhoto]);

  const handleAvatarError = () => {
    if (avatarSrc !== "/images/default-farmer-avatar.jpg") {
      // Custom uploaded photo failed -> fall back to realistic local avatar
      setAvatarSrc("/images/default-farmer-avatar.jpg");
    } else {
      // Local default image failed -> fall back to initials / UserIcon
      setAvatarLoadFailed(true);
    }
  };

  const [formData, setFormData] = useState({
    farmerName: farmerDetails?.farmerName || "",
    mobile: farmerDetails?.mobile || "",
    location: farmerDetails?.location || "",
    district:
      farmerDetails?.district ||
      (farmerDetails?.location ? farmerDetails.location.split(",")[0].trim() : ""),
    state: farmerDetails?.state || "Maharashtra",
    latitude: farmerDetails?.latitude || null,
    longitude: farmerDetails?.longitude || null,
    area: farmerDetails?.area || "",
    farmingMode: farmerDetails?.farmingMode || "already_sown",
    season: farmerDetails?.season || "Kharif",
    crop: farmerDetails?.crop || "",
    sowingDate: farmerDetails?.sowingDate || ""
  });

  const handleOpenEdit = () => {
    setFormData({
      farmerName: farmerDetails?.farmerName || "",
      mobile: farmerDetails?.mobile || "",
      location: farmerDetails?.location || "",
      district:
        farmerDetails?.district ||
        (farmerDetails?.location ? farmerDetails.location.split(",")[0].trim() : ""),
      state: farmerDetails?.state || "Maharashtra",
      latitude: farmerDetails?.latitude || null,
      longitude: farmerDetails?.longitude || null,
      area: farmerDetails?.area || "",
      farmingMode: farmerDetails?.farmingMode || "already_sown",
      season: farmerDetails?.season || "Kharif",
      crop: farmerDetails?.crop || "",
      sowingDate: farmerDetails?.sowingDate || ""
    });
    setErrorMsg("");
    setSuccessMsg("");
    setIsEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!farmerDetails?.id) {
      setErrorMsg(t.errorFarmerIdNotFound || "Farmer ID not found.");
      return;
    }

    try {
      setSaving(true);
      setErrorMsg("");

      const isAlreadySown = formData.farmingMode === "already_sown";

      if (isAlreadySown && !formData.crop.trim()) {
        setErrorMsg(t.errorEnterActiveCrop || "Please enter your active crop.");
        setSaving(false);
        return;
      }

      const locStr =
        formData.location ||
        `${formData.district || "Pune"}, ${formData.state || "Maharashtra"}`;
      const payload = {
        farmer_name: formData.farmerName.trim(),
        mobile: formData.mobile.trim(),
        location: locStr.trim(),
        district: formData.district || locStr.split(",")[0].trim(),
        state: formData.state || "Maharashtra",
        latitude: formData.latitude,
        longitude: formData.longitude,
        area: parseFloat(formData.area) || 1.0,
        farming_mode: formData.farmingMode,
        season: formData.season,
        crop: formData.crop.trim() || null,
        sowing_date: isAlreadySown && formData.sowingDate ? formData.sowingDate : null
      };

      const res = await apiFetch(`/api/farmers/${farmerDetails.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error(t.errorProfileUpdate || "Failed to update farmer profile in database.");
      }

      const updated = await res.json();
      const mappedDetails = {
        id: updated.id,
        farmerName: updated.farmer_name,
        mobile: updated.mobile,
        location: updated.location,
        district: updated.district,
        state: updated.state,
        latitude: updated.latitude,
        longitude: updated.longitude,
        area: updated.area,
        farmingMode: updated.farming_mode || formData.farmingMode,
        season: updated.season,
        crop: updated.crop,
        sowingDate: updated.sowing_date
      };

      onProfileUpdated?.(mappedDetails);
      setIsEditing(false);
      setSuccessMsg(t.profileUpdateSuccess || "Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      console.error("Profile update error:", err);
      setErrorMsg(err.message || t.errorProfileUpdate || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const isPlanMode = farmerDetails?.farmingMode === "plan_before_sowing";
  const farmerName = farmerDetails?.farmerName || "Aryan Darode";
  const mobileNumber = farmerDetails?.mobile || "—";
  const farmLocation =
    farmerDetails?.location ||
    (farmerDetails?.district
      ? `${farmerDetails.district}, ${farmerDetails.state || "Maharashtra"}`
      : "Pune, Maharashtra");

  const pageTitle = t.farmerProfileTitle || "Farmer Profile & Farm Settings";
  const pageSubtitle =
    t.farmerProfileSubtitle || "Manage your farm location, crops, and application preferences";

  return (
    <div className="profile-view-container">
      {/* Page Heading */}
      <div className="profile-page-header">
        <div className="profile-header-main">
          <div className="profile-header-icon" aria-hidden="true">
            <LeafIcon size={22} color="#168653" />
          </div>
          <div>
            <h1 className="profile-header-title">{pageTitle}</h1>
            <p className="profile-header-subtitle">{pageSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMsg && (
        <div className="profile-success-banner" role="status">
          <CheckIcon size={18} color="#14532D" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ═══ 1. UNIFIED FARMER PROFILE CONTAINER ═══ */}
      <div className="profile-unified-container">
        <div className="profile-unified-content">

          {/* SECTION A: FARMER IDENTITY */}
          <div className="profile-unified-identity">
            <div className="profile-identity-left">
              <div
                className="profile-avatar-circle"
                title={farmerName}
                aria-label={t.avatarAria || "Farmer Profile Photo"}
              >
                {!avatarLoadFailed ? (
                  <img
                    src={avatarSrc}
                    alt={t.avatarAlt || farmerName || "Farmer Avatar"}
                    className="profile-avatar-img"
                    onError={handleAvatarError}
                  />
                ) : (
                  <span className="profile-avatar-fallback">
                    {farmerName ? (
                      getFarmerInitials(farmerName)
                    ) : (
                      <UserIcon size={32} color="#14532D" />
                    )}
                  </span>
                )}
              </div>
              <div className="profile-identity-info">
                <h2 className="profile-farmer-name">{farmerName}</h2>
                <div className="profile-identity-meta">
                  <span className="profile-phone-pill">
                    <span aria-hidden="true">📱</span>
                    <span>+91 {mobileNumber}</span>
                  </span>
                  <span className="profile-location-badge">
                    <MapPinIcon size={13} color="#168653" />
                    <span>{farmLocation}</span>
                    {farmerDetails?.latitude && farmerDetails?.longitude && (
                      <span style={{ fontSize: "11px", opacity: 0.7, marginLeft: "2px" }}>
                        ({Number(farmerDetails.latitude).toFixed(2)}°,{" "}
                        {Number(farmerDetails.longitude).toFixed(2)}°)
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="profile-edit-btn"
              onClick={handleOpenEdit}
              aria-label={t.editProfile || "Edit Profile"}
            >
              <EditIcon size={16} />
              <span>{t.editProfile || "Edit Profile"}</span>
            </button>
          </div>

          <div className="profile-unified-divider" />

          {/* SECTION B: FARMING INFORMATION */}
          <div className="profile-unified-section">
            <div className="profile-section-title-wrap">
              <h3 className="profile-section-title">
                <LeafIcon size={18} color="#168653" />
                <span>{t.farmDetailsHeading || "Farm Details"}</span>
              </h3>
            </div>

            <div className="profile-farm-grid">
              {/* Farming Mode Card */}
              <div className="profile-info-card">
                <div className="profile-card-top">
                  <span className="profile-card-label">
                    {t.farmingModeLabel || "Farming Mode"}
                  </span>
                  <div className="profile-card-icon">
                    <LeafIcon size={14} color="#168653" />
                  </div>
                </div>
                <div className="profile-card-value">
                  {isPlanMode
                    ? t.planBeforeSowingVal || "Plan Before Sowing"
                    : t.alreadySownVal || "Already Sown"}
                </div>
              </div>

              {/* Selected Crop Card */}
              <div className="profile-info-card crop-accent">
                <div className="profile-card-top">
                  <span className="profile-card-label">
                    {t.selectedCropLabel || "Selected Crop"}
                  </span>
                  <div className="profile-card-icon">
                    <LeafIcon size={14} color="#14532D" />
                  </div>
                </div>
                <div className="profile-card-value">
                  {farmerDetails?.crop
                    ? getCropDisplayName(farmerDetails.crop, language)
                    : isPlanMode
                    ? t.planningModeOptionalVal || "Planning Mode (Optional)"
                    : t.notSelectedVal || "Not Selected"}
                </div>
              </div>

              {/* Season Card */}
              <div className="profile-info-card">
                <div className="profile-card-top">
                  <span className="profile-card-label">
                    {t.seasonLabel || t.season || "Season"}
                  </span>
                  <div className="profile-card-icon">
                    <SunIcon size={14} color="#168653" />
                  </div>
                </div>
                <div className="profile-card-value">
                  {getSeasonDisplayName(farmerDetails?.season || "Kharif", t)}
                </div>
              </div>

              {/* Farm Area Card */}
              <div className="profile-info-card">
                <div className="profile-card-top">
                  <span className="profile-card-label">
                    {t.farmAreaLabel || t.farmArea || "Farm Area"}
                  </span>
                  <div className="profile-card-icon">
                    <MapPinIcon size={14} color="#168653" />
                  </div>
                </div>
                <div className="profile-card-value">
                  {farmerDetails?.area || "—"} {t.acresUnit || "Acres"}
                </div>
              </div>

              {/* Sowing Date Card */}
              <div className="profile-info-card">
                <div className="profile-card-top">
                  <span className="profile-card-label">
                    {t.sowingDateLabel || t.sowingDate || "Sowing Date"}
                  </span>
                  <div className="profile-card-icon">
                    <CalendarIcon size={14} color="#168653" />
                  </div>
                </div>
                <div className="profile-card-value">
                  {formatSowingDate(farmerDetails?.sowingDate, isPlanMode, t, language)}
                </div>
              </div>
            </div>

            {/* Plan Mode Transition Banner (if applicable) */}
            {isPlanMode && onTransitionToSown && (
              <div className="profile-transition-card">
                <div className="transition-card-left">
                  <div className="transition-card-icon">
                    <LeafIcon size={18} color="#168653" />
                  </div>
                  <div>
                    <h4 className="transition-card-title">
                      {t.readyToPlantTitle || "Ready to Plant your Crop?"}
                    </h4>
                    <p className="transition-card-desc">
                      {t.readyToPlantDesc ||
                        "Transition to 'Already Sown' by selecting your planted crop and sowing date to activate full crop tracking."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="transition-card-btn"
                  onClick={onTransitionToSown}
                >
                  <LeafIcon size={16} />
                  <span>{t.markAsSownBtn || "Mark as Sown"}</span>
                </button>
              </div>
            )}
          </div>

          <div className="profile-unified-divider" />

          {/* SECTION C: LANGUAGE PREFERENCES */}
          <div className="profile-unified-section">
            <div className="profile-settings-header">
              <h3 className="profile-section-title">
                <GlobeIcon size={18} color="#168653" />
                <span>{t.languagePreferencesTitle || "Language Preferences"}</span>
              </h3>
              <p className="profile-settings-desc">
                {t.languagePreferencesDesc || "Choose the language used throughout Agrinexa."}
              </p>
            </div>

            {/* Multilingual Selector */}
            <div
              className="profile-lang-selector"
              role="radiogroup"
              aria-label={t.languagePreferencesTitle || "Select Language"}
            >
              {[
                { code: "en", label: "English", sub: "English" },
                { code: "hi", label: "हिंदी", sub: "Hindi" },
                { code: "mr", label: "मराठी", sub: "Marathi" }
              ].map((item) => {
                const isActive = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    className={`profile-lang-btn ${isActive ? "active" : ""}`}
                    onClick={() => onLanguageChange?.(item.code)}
                    role="radio"
                    aria-checked={isActive}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "2px",
                        textAlign: "left"
                      }}
                    >
                      <span className="profile-lang-name">{item.label}</span>
                      <span
                        style={{
                          fontSize: "11px",
                          color: isActive ? "#14532D" : "#64756A"
                        }}
                      >
                        {item.sub}
                      </span>
                    </div>
                    {isActive && (
                      <div className="profile-lang-check">
                        <CheckIcon size={12} color="#FFFFFF" strokeWidth={2.5} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="profile-unified-divider" />

          {/* SECTION D: FARM SETTINGS & MANAGEMENT */}
          <div className="profile-unified-section">
            <div className="profile-settings-header">
              <h3 className="profile-section-title">
                <SettingsIcon size={18} color="#168653" />
                <span>
                  {t.farmManagementTitle || "Farm & Account Management"}
                </span>
              </h3>
              <p className="profile-settings-desc">
                {t.farmManagementDesc ||
                  "Quickly manage your farm information, location, and crop details."}
              </p>
            </div>

            <div className="profile-actions-list">
              <button
                type="button"
                className="profile-action-item"
                onClick={handleOpenEdit}
              >
                <div className="profile-action-text">
                  <span className="profile-action-label">
                    {t.editFarmerDetailsAction || "Edit Farmer Details"}
                  </span>
                  <span className="profile-action-hint">
                    {farmerName} • +91 {mobileNumber}
                  </span>
                </div>
                <ChevronRightIcon size={16} color="#64756A" />
              </button>

              <button
                type="button"
                className="profile-action-item"
                onClick={handleOpenEdit}
              >
                <div className="profile-action-text">
                  <span className="profile-action-label">
                    {t.updateFarmLocationAction || "Update Farm Location"}
                  </span>
                  <span className="profile-action-hint">{farmLocation}</span>
                </div>
                <ChevronRightIcon size={16} color="#64756A" />
              </button>

              <button
                type="button"
                className="profile-action-item"
                onClick={handleOpenEdit}
              >
                <div className="profile-action-text">
                  <span className="profile-action-label">
                    {t.cropSowingDetailsAction || "Crop & Sowing Details"}
                  </span>
                  <span className="profile-action-hint">
                    {farmerDetails?.crop
                      ? getCropDisplayName(farmerDetails.crop, language)
                      : t.crop || "Crop"}{" "}
                    • {farmerDetails?.area || "—"} {t.acresUnit || "Acres"}
                  </span>
                </div>
                <ChevronRightIcon size={16} color="#64756A" />
              </button>
            </div>
          </div>

          {/* SECTION E: DESTRUCTIVE ACTION (LOGOUT) */}
          {onSignOut && (
            <>
              <div className="profile-unified-divider" />
              <div className="profile-unified-logout">
                <div className="profile-logout-left">
                  <div className="profile-logout-icon-wrap" aria-hidden="true">
                    <LogOutIcon size={20} color="#DC2626" />
                  </div>
                  <div>
                    <h4 className="profile-logout-title">
                      {t.signOutTitle || "Sign Out"}
                    </h4>
                    <p className="profile-logout-desc">
                      {t.signOutDesc ||
                        "You will be securely signed out from your account."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="profile-logout-btn"
                  onClick={onSignOut}
                  aria-label={t.signOutBtn || "Sign Out"}
                >
                  <LogOutIcon size={16} />
                  <span>{t.signOutBtn || "Sign Out"}</span>
                </button>
              </div>
            </>
          )}

        </div>
      </div>

      {/* 2. Edit Profile Modal */}
      {isEditing && (
        <div className="modal-backdrop" onClick={() => setIsEditing(false)}>
          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
          >
            <div className="profile-modal-header">
              <h3 id="edit-profile-title" className="modal-title">
                {t.editFarmerProfileTitle || "Edit Farmer Profile"}
              </h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsEditing(false)}
                aria-label={t.close || "Close"}
              >
                <XIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="profile-form">
              {errorMsg && (
                <div className="form-error-banner" role="alert">
                  <span>⚠️ {errorMsg}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">{t.farmerName || "Farmer Name"} *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.farmerName}
                  onChange={(e) =>
                    setFormData({ ...formData, farmerName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  {t.mobile || t.mobileNumber || "Mobile Number"} *
                </label>
                <input
                  type="tel"
                  className="form-input"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label className="form-label">
                  {t.locationDistrictLabel || "Farm Location (District & State)"} *
                </label>
                <FarmLocationPicker
                  value={{
                    district: formData.district,
                    state: formData.state,
                    latitude: formData.latitude,
                    longitude: formData.longitude,
                    location: formData.location
                  }}
                  onChange={(newLoc) => {
                    setFormData({
                      ...formData,
                      district: newLoc.district,
                      state: newLoc.state,
                      latitude: newLoc.latitude,
                      longitude: newLoc.longitude,
                      location: newLoc.location || newLoc.district
                    });
                  }}
                  language={language}
                  compact={true}
                />
              </div>

              {/* Farming Mode Selection */}
              <div className="form-group">
                <label className="form-label">
                  {t.farmingSituationLabel || "Farming Situation (Mode)"} *
                </label>
                <div className="profile-mode-toggle-group">
                  <button
                    type="button"
                    className={`profile-mode-btn ${
                      formData.farmingMode === "plan_before_sowing" ? "active" : ""
                    }`}
                    onClick={() =>
                      setFormData({ ...formData, farmingMode: "plan_before_sowing" })
                    }
                  >
                    <span>🌱</span>
                    <span>
                      {t.planBeforeSowingVal || "Plan Before Sowing"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`profile-mode-btn ${
                      formData.farmingMode === "already_sown" ? "active" : ""
                    }`}
                    onClick={() =>
                      setFormData({ ...formData, farmingMode: "already_sown" })
                    }
                  >
                    <span>🌾</span>
                    <span>{t.alreadySownVal || "Already Sown"}</span>
                  </button>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">
                    {t.crop || t.selectedCropLabel || "Crop"}{" "}
                    {formData.farmingMode === "already_sown"
                      ? "*"
                      : t.optionalSuffix || "(Optional)"}
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={
                      formData.farmingMode === "plan_before_sowing"
                        ? t.planningModeOptionalVal || "Optional in planning mode"
                        : t.cropPlaceholder || "e.g. Gram, Soybean"
                    }
                    value={formData.crop}
                    onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
                    required={formData.farmingMode === "already_sown"}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {t.seasonLabel || t.season || "Season"}
                  </label>
                  <select
                    className="form-input"
                    value={formData.season}
                    onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                  >
                    <option value="Kharif">{t.kharifSeason || "Kharif"}</option>
                    <option value="Rabi">{t.rabiSeason || "Rabi"}</option>
                    <option value="Summer">{t.summerSeason || "Summer"}</option>
                    <option value="Whole Year">{t.wholeYearSeason || "Whole Year"}</option>
                    <option value="Not sure">{t.notSureSeason || "Not sure yet"}</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">
                    {t.farmAreaLabel || t.farmArea || "Farm Area"} (
                    {t.acresUnit || "Acres"})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {t.sowingDateLabel || t.sowingDate || "Sowing Date"}{" "}
                    {formData.farmingMode === "already_sown"
                      ? "*"
                      : t.optionalSuffix || "(Optional)"}
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.sowingDate}
                    onChange={(e) =>
                      setFormData({ ...formData, sowingDate: e.target.value })
                    }
                    required={formData.farmingMode === "already_sown"}
                  />
                </div>
              </div>

              <div className="profile-form-footer">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsEditing(false)}
                >
                  {t.cancelBtn || "Cancel"}
                </button>
                <button
                  type="submit"
                  className="btn-modal-save"
                  disabled={saving}
                >
                  {saving
                    ? t.savingChanges || "Saving..."
                    : t.saveChangesBtn || "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
