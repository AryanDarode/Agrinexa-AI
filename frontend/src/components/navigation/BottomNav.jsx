import React from "react";
import translations from "../../translations";
import { HouseIcon, SproutIcon, HistoryIcon, BellIcon, BotIcon } from "../common/Icons";
import FarmerAvatar from "../common/FarmerAvatar";

export default function BottomNav({
  currentTab,
  onTabChange,
  onOpenAI,
  farmerDetails,
  language = "en",
  unreadAlertsCount = 0
}) {
  const t = translations[language] || translations.en;

  const tabs = [
    {
      id: "dashboard",
      label: language === "hi" ? "होम" : language === "mr" ? "होम" : "Home",
      icon: HouseIcon
    },
    {
      id: "crops",
      label: language === "hi" ? "फसलें" : language === "mr" ? "पिके" : "Crops",
      icon: SproutIcon
    },
    {
      id: "history",
      label: language === "hi" ? "इतिहास" : language === "mr" ? "इतिहास" : "History",
      icon: HistoryIcon
    },
    {
      id: "alerts",
      label: language === "hi" ? "अलर्ट" : language === "mr" ? "अलर्ट" : "Alerts",
      icon: BellIcon,
      badge: unreadAlertsCount > 0 ? unreadAlertsCount : null
    },
    {
      id: "profile",
      label: language === "hi" ? "प्रोफ़ाइल" : language === "mr" ? "प्रोफाइल" : "Profile",
      icon: null,
      isAvatar: true
    }
  ];

  return (
    <nav className="bottom-nav-bar" aria-label="Mobile Navigation">
      <div className="bottom-nav-inner">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          const IconComponent = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              className={`bottom-nav-item ${isActive ? "active" : ""}`}
              onClick={() => onTabChange(tab.id)}
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
            >
              <div className="bottom-nav-icon-wrapper">
                {tab.isAvatar ? (
                  <FarmerAvatar
                    farmerDetails={farmerDetails}
                    size={26}
                    language={language}
                    style={{
                      border: isActive ? "2px solid #16704A" : "1.5px solid rgba(22, 112, 74, 0.2)",
                      boxShadow: isActive ? "0 0 0 2px rgba(22,112,74,0.15)" : "none"
                    }}
                  />
                ) : (
                  IconComponent && (
                    <span className="bottom-nav-icon-circle">
                      <IconComponent
                        size={16}
                        strokeWidth={isActive ? 2.2 : 1.8}
                        color={isActive ? "#124B35" : "#64748B"}
                      />
                    </span>
                  )
                )}
                {tab.badge && <span className="bottom-nav-badge">{tab.badge}</span>}
              </div>
              <span className="bottom-nav-label">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
