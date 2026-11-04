import React from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import { LeafIcon, SparklesIcon, CalendarIcon } from "../common/Icons";

export default function EmptyJourneyCard({
  locationName,
  season,
  language = "en",
  onBrowseCrops
}) {
  const isMr = language === "mr";
  const isHi = language === "hi";

  return (
    <Card className="empty-journey-card">
      <div className="empty-journey-content">
        <div className="empty-journey-icon-wrap">
          <span className="empty-journey-icon">🌱</span>
        </div>

        <div className="empty-journey-text">
          <div className="empty-journey-badge">
            <SparklesIcon size={14} />
            <span>
              {isMr ? "पेरणीपूर्वी नियोजन मोड" : isHi ? "बुवाई पूर्व योजना मोड" : "Pre-Sowing Planning Phase"}
            </span>
          </div>

          <h3 className="empty-journey-title">
            {isMr
              ? "तुमचा पीक प्रवास सुरू करण्यासाठी पीक निवडा"
              : isHi
              ? "अपनी फसल यात्रा शुरू करने के लिए फसल चुनें"
              : "Choose a crop to start your farming journey"}
          </h3>

          <p className="empty-journey-desc">
            {isMr
              ? `${locationName || "तुमच्या भागासाठी"} ऐतिहासिक उत्पादन नोंदी व मातीच्या पोषणमूल्यांवर आधारित शिफारसी पहा. एकदा तुम्ही पीक निश्चित केले की, अ‍ॅग्रीनेक्सा हवामान-अनुकूल पेरणी खिडकी, दैनंदिन कामांचे वेळापत्रक आणि टप्प्याटप्प्याने प्रगती ट्रॅक करेल.`
              : isHi
              ? `${locationName || "आपके क्षेत्र"} के ऐतिहासिक उपज रिकॉर्ड और मिट्टी के आधार पर सिफारिशें देखें। एक बार फसल चुनने के बाद, एग्रीनेक्सा मौसम-अनुकूल बुवाई अवधि, चरण-दर-चरण कार्य और वास्तविक प्रगति प्रदर्शित करेगा।`
              : `Review ranked crop recommendations for ${locationName || "your farm"} based on historical yield patterns and soil nutrients. Once you select and confirm a crop, Agrinexa will generate your agro-climatic sowing window, step-by-step farming tasks, and track your actual progress.`}
          </p>

          <div className="empty-journey-highlights">
            <span className="ej-highlight-item">
              ✓ {isMr ? "हवामान-आधारित पेरणी खिडकी" : isHi ? "मौसम-आधारित बुवाई खिड़की" : "Weather-Calibrated Sowing Window"}
            </span>
            <span className="ej-highlight-item">
              ✓ {isMr ? "१३ टप्प्यांचे कृती वेळापत्रक" : isHi ? "13 चरणों की कार्य समय-सारिणी" : "13-Stage Farming Action Timeline"}
            </span>
            <span className="ej-highlight-item">
              ✓ {isMr ? "'तुमचे पुढील पाऊल' सल्ला" : isHi ? "'अगला कदम' मार्गदर्शन" : "'Your Next Step' Priority Guidance"}
            </span>
          </div>
        </div>

        <div className="empty-journey-action">
          <Button
            variant="primary"
            size="lg"
            icon={<LeafIcon size={18} />}
            onClick={onBrowseCrops}
          >
            {isMr ? "शिफारस केलेली पिके पहा →" : isHi ? "अनुशंसित फसलें देखें →" : "Browse Recommended Crops →"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
