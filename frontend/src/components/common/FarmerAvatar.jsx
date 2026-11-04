import React, { useState, useEffect } from "react";
import { UserIcon } from "./Icons";

/**
 * Shared FarmerAvatar component — renders the farmer's photo or the
 * default cartoon/realistic avatar consistently across the entire app.
 *
 * Props:
 *   farmerDetails  — the global farmerDetails object
 *   size           — pixel size (width & height). Default: 40
 *   language       — "en" | "hi" | "mr" for accessibility labels
 *   className      — optional extra CSS class on the wrapper
 *   style          — optional inline style override on the wrapper
 *   onClick        — optional click handler
 */

const DEFAULT_AVATAR = "/images/default-farmer-avatar.jpg";

const A11Y_LABELS = {
  en: "Farmer Profile Photo",
  hi: "किसान प्रोफ़ाइल फ़ोटो",
  mr: "शेतकरी प्रोफाइल फोटो"
};

function getFarmerInitials(name) {
  if (!name || typeof name !== "string") return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].substring(0, 2).toUpperCase();
}

export default function FarmerAvatar({
  farmerDetails,
  size = 40,
  language = "en",
  className = "",
  style = {},
  onClick
}) {
  const customPhoto =
    farmerDetails?.avatarUrl ||
    farmerDetails?.photoUrl ||
    farmerDetails?.profilePhoto;

  const [src, setSrc] = useState(customPhoto || DEFAULT_AVATAR);
  const [failed, setFailed] = useState(false);

  // Sync whenever farmerDetails photo fields change
  useEffect(() => {
    const photo =
      farmerDetails?.avatarUrl ||
      farmerDetails?.photoUrl ||
      farmerDetails?.profilePhoto;
    setSrc(photo || DEFAULT_AVATAR);
    setFailed(false);
  }, [
    farmerDetails?.avatarUrl,
    farmerDetails?.photoUrl,
    farmerDetails?.profilePhoto
  ]);

  const handleError = () => {
    if (src !== DEFAULT_AVATAR) {
      setSrc(DEFAULT_AVATAR);
    } else {
      setFailed(true);
    }
  };

  const farmerName = farmerDetails?.farmerName || "";
  const ariaLabel = A11Y_LABELS[language] || A11Y_LABELS.en;
  const borderRadius = "50%";

  const wrapperStyle = {
    width: size,
    height: size,
    borderRadius,
    overflow: "hidden",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #A7F3D0",
    boxShadow: "0 0 0 2px rgba(22,134,83,0.18), 0 2px 8px rgba(22,134,83,0.14)",
    background: "#D1FAE5",
    flexShrink: 0,
    cursor: onClick ? "pointer" : "default",
    transition: "box-shadow 0.2s ease, transform 0.15s ease",
    ...style
  };

  const imgStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "center top",
    display: "block"
  };

  const fallbackStyle = {
    fontSize: Math.max(12, Math.round(size * 0.38)),
    fontWeight: 700,
    color: "#14532D",
    letterSpacing: "-0.5px",
    userSelect: "none"
  };

  return (
    <div
      className={`farmer-avatar-wrapper ${className}`}
      style={wrapperStyle}
      aria-label={ariaLabel}
      title={farmerName || ariaLabel}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => (e.key === "Enter" || e.key === " ") && onClick(e)
          : undefined
      }
    >
      {!failed ? (
        <img
          src={src}
          alt={farmerName || ariaLabel}
          style={imgStyle}
          onError={handleError}
          draggable={false}
        />
      ) : (
        <span style={fallbackStyle}>
          {farmerName ? (
            getFarmerInitials(farmerName)
          ) : (
            <UserIcon size={Math.round(size * 0.5)} color="#14532D" />
          )}
        </span>
      )}
    </div>
  );
}
