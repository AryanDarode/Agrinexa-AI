import React from "react";
import Icon from "./Icons";

/**
 * Agrinexa — Farm Action Card (Modern, Compact, Polished)
 * Horizontal layout:
 * - Left: Distinct themed icon badge (20px icon in 40px container)
 * - Center: Category tag, status pill, bold title, compact 2-line description
 * - Right: Subtle animated chevron arrow indicating navigation
 *
 * Tones:
 * - "good": Green (Balanced, Optimal, Planning)
 * - "watch": Amber (Nutrient deficit, Moderate risk, Attention)
 * - "act": Sky/Water Blue (Irrigation schedule, Farm action)
 * - "risk": Red (High pest/disease risk, Urgent irrigation)
 */
export function ActionCard({
  iconName = "sprout",
  category,
  title,
  description,
  tone = "good",
  statusLabel,
  onClick,
  className = "",
  style = {},
}) {
  const tones = {
    good: {
      iconColor: "#15803D", // Green-700
      iconBg: "#DCFCE7",   // Green-100
      border: "rgba(34, 197, 94, 0.25)",
      badgeBg: "#DCFCE7",
      badgeText: "#15803D",
      hoverBg: "#F0FDF4",
      stripe: "#16A34A",
    },
    watch: {
      iconColor: "#B45309", // Amber-700
      iconBg: "#FEF3C7",   // Amber-100
      border: "rgba(245, 158, 11, 0.35)",
      badgeBg: "#FEF3C7",
      badgeText: "#92400E",
      hoverBg: "#FFFBEB",
      stripe: "#F59E0B",
    },
    act: {
      iconColor: "#0284C7", // Sky-600
      iconBg: "#E0F2FE",   // Sky-100
      border: "rgba(2, 132, 199, 0.28)",
      badgeBg: "#E0F2FE",
      badgeText: "#0369A1",
      hoverBg: "#F0F9FF",
      stripe: "#0284C7",
    },
    risk: {
      iconColor: "#DC2626", // Red-600
      iconBg: "#FEE2E2",   // Red-100
      border: "rgba(239, 68, 68, 0.38)",
      badgeBg: "#FEE2E2",
      badgeText: "#991B1B",
      hoverBg: "#FEF2F2",
      stripe: "#DC2626",
    },
  };

  const scheme = tones[tone] || tones.good;
  const isClickable = Boolean(onClick);
  const needsAttention = tone === "risk" || tone === "watch";

  return (
    <div
      className={`ag-farm-action-card ag-farm-action-card--${tone} ${needsAttention ? "ag-farm-action-card--attention" : ""} ${className}`}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={isClickable ? `${category ? `${category}: ` : ""}${title}${statusLabel ? ` (${statusLabel})` : ""}` : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        backgroundColor: "var(--surface, #FFFFFF)",
        border: `1.5px solid ${scheme.border}`,
        borderRadius: "var(--radius-md, 10px)",
        padding: "12px 14px",
        cursor: isClickable ? "pointer" : "default",
        position: "relative",
        overflow: "hidden",
        minHeight: "76px",
        boxSizing: "border-box",
        transition: "transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease, border-color 180ms ease",
        ...style,
      }}
    >
      {/* Left: Compact Icon Badge */}
      <div
        className="ag-farm-action-card__icon"
        style={{
          width: 40,
          height: 40,
          flexShrink: 0,
          borderRadius: "8px",
          backgroundColor: scheme.iconBg,
          color: scheme.iconColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 180ms ease",
        }}
      >
        <Icon name={iconName} size={20} color={scheme.iconColor} strokeWidth={1.75} />
      </div>

      {/* Center: Title & Description Column */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Category + Status badge row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "3px",
            flexWrap: "wrap",
          }}
        >
          {category && (
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                color: "var(--text-3, #64748B)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                lineHeight: 1,
              }}
            >
              {category}
            </span>
          )}

          {statusLabel && (
            <span
              className={`ag-farm-action-card__pill ag-farm-action-card__pill--${tone}`}
              style={{
                fontSize: "10.5px",
                fontWeight: 600,
                color: scheme.badgeText,
                backgroundColor: scheme.badgeBg,
                padding: "2px 7px",
                borderRadius: "12px",
                lineHeight: "1.3",
                letterSpacing: "0.01em",
                whiteSpace: "nowrap",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              {needsAttention && (
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    backgroundColor: scheme.iconColor,
                    display: "inline-block",
                  }}
                />
              )}
              {statusLabel}
            </span>
          )}
        </div>

        {/* Action Title */}
        <h3
          style={{
            fontSize: "13.5px",
            fontWeight: 700,
            color: "var(--text-1, #0F172A)",
            lineHeight: 1.3,
            margin: "0 0 3px 0",
            letterSpacing: "-0.01em",
            wordBreak: "break-word",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
          title={title}
        >
          {title}
        </h3>

        {/* Short, Useful Description */}
        {description && (
          <p
            style={{
              fontSize: "11.5px",
              color: "var(--text-2, #475569)",
              lineHeight: 1.35,
              margin: 0,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {description}
          </p>
        )}
      </div>

      {/* Right: Subtle Directional Chevron */}
      {isClickable && (
        <div
          className="ag-farm-action-card__arrow"
          style={{
            flexShrink: 0,
            color: scheme.iconColor,
            opacity: 0.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "opacity 160ms ease, transform 160ms ease",
          }}
        >
          <Icon name="chevronRight" size={15} color={scheme.iconColor} strokeWidth={2} />
        </div>
      )}
    </div>
  );
}

export default ActionCard;
