/**
 * AgrinexaLogo — Shared logo component for the Agrinexa application.
 * Renders the official Agrinexa emblem PNG with a guaranteed transparent background.
 * Centralising the logo here makes future branding updates easy.
 */

import React from "react";

/**
 * @param {number}  height      - Desired height in px (width scales automatically to preserve aspect ratio).
 * @param {string}  alt         - Alt text for accessibility.
 * @param {string}  className   - Optional CSS class for additional styling.
 * @param {object}  style       - Optional inline style overrides.
 */
export default function AgrinexaLogo({
  height = 48,
  alt = "Agrinexa Logo",
  className = "",
  style = {}
}) {
  return (
    <img
      src="/images/agrinexa-logo.png"
      alt={alt}
      height={height}
      width={height}
      className={`agrinexa-logo ${className}`}
      style={{
        objectFit: "contain",
        display: "block",
        flexShrink: 0,
        ...style
      }}
    />
  );
}
