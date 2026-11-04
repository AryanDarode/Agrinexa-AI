import { useEffect, useState } from "react";
import AgrinexaLogo from "./components/common/AgrinexaLogo.jsx";
import { getTranslation } from "./translations";

import MobileLogin from "./MobileLogin.jsx";
import LanguageSelection from "./LanguageSelection.jsx";
import FarmerSetup from "./FarmerSetup.jsx";
import Dashboard from "./Dashboard.jsx";
import { apiFetch } from "./utils/apiConfig";


function App() {

  // ==========================================
  // SCREEN STATE MACHINE
  // Screens: "login" | "language" | "setup" | "dashboard"
  // ==========================================

  const [screen, setScreen] = useState("login");


  // ==========================================
  // VERIFIED MOBILE
  // ==========================================

  const [verifiedMobile, setVerifiedMobile] =
    useState("");


  // ==========================================
  // LANGUAGE PREFERENCE
  // ==========================================

  const [preferredLanguage, setPreferredLanguage] =
    useState(
      () =>
        localStorage.getItem("agrinexa_language") || ""
    );


  // ==========================================
  // FARMER DETAILS
  // ==========================================

  const [farmerDetails, setFarmerDetails] =
    useState(null);


  // ==========================================
  // LOADING FARMER FROM LOCALSTORAGE
  // ==========================================

  const [initializing, setInitializing] =
    useState(true);


  // ==========================================
  // APPLY LANGUAGE TO DOCUMENT
  // ==========================================

  const applyLanguage = (lang) => {
    document.documentElement.lang = lang || "en";
    document.documentElement.setAttribute(
      "data-lang",
      lang || "en"
    );
  };

  useEffect(() => {
    if (preferredLanguage) {
      applyLanguage(preferredLanguage);
    }
  }, [preferredLanguage]);


  // ==========================================
  // BOOT: DETERMINE WHERE TO START
  // On app load, check if we have an existing session
  // If farmer ID in localStorage → auto-login to dashboard
  // If language but no farmer → go to setup
  // ==========================================
  // BOOT: DETERMINE WHERE TO START
  // On app load, check if we have an existing session
  // Always query PostgreSQL to restore latest saved database state
  // ==========================================

  useEffect(() => {
    const init = async () => {
      const savedLang = localStorage.getItem("agrinexa_language");
      const savedFarmerId = localStorage.getItem("agrinexa_farmer_id");
      const savedMobile = localStorage.getItem("agrinexa_mobile");

      if (savedLang) {
        applyLanguage(savedLang);
        setPreferredLanguage(savedLang);
      }

      // If we have saved farmer ID or mobile, restore from backend DB
      if (savedFarmerId || savedMobile) {
        try {
          let url = savedFarmerId 
            ? `/api/farmers/${savedFarmerId}` 
            : `/api/farmers/by-mobile/${encodeURIComponent(savedMobile)}`;
          const res = await apiFetch(url);

          if (res.ok) {
            const resultData = await res.json();
            const data = resultData.farmer || resultData;

            setFarmerDetails({
              id: data.id,
              farmerName: data.farmer_name || data.farmerName,
              mobile: data.mobile,
              location: data.location,
              district: data.district,
              state: data.state,
              latitude: data.latitude,
              longitude: data.longitude,
              area: data.area,
              farmingMode: data.farming_mode || data.farmingMode || (data.sowing_date ? "already_sown" : "plan_before_sowing"),
              season: data.season,
              crop: data.crop,
              sowingDate: data.sowing_date || data.sowingDate,
              preferredLanguage: data.preferred_language || savedLang || "en",
              avatar: data.avatar || "default"
            });

            setVerifiedMobile(data.mobile);
            const langToUse = data.preferred_language || savedLang || "en";
            localStorage.setItem("agrinexa_language", langToUse);
            localStorage.setItem("agrinexa_farmer_id", data.id.toString());
            localStorage.setItem("agrinexa_mobile", data.mobile);
            applyLanguage(langToUse);
            setPreferredLanguage(langToUse);

            // Check if profile is complete
            const isComplete = Boolean(
              (data.farmer_name || data.farmerName) &&
              (data.location || data.district)
            );

            if (isComplete) {
              setScreen("dashboard");
            } else {
              setScreen("setup");
            }
            return;
          }
        } catch (err) {
          console.warn("Could not auto-restore session from backend:", err);
        }
      }

      // If not authenticated or account not found
      setScreen("login");
    };

    init().finally(() => setInitializing(false));
  }, []);


  // ==========================================
  // HANDLERS
  // ==========================================

  const handleOtpVerified = async (authResult) => {
    // authResult can be { mobile, accountExists, isProfileComplete, farmer } or a plain string
    let mob = typeof authResult === "string" ? authResult : authResult?.mobile || "";
    let exists = Boolean(authResult?.accountExists);
    let complete = Boolean(authResult?.isProfileComplete);
    let farmer = authResult?.farmer || null;

    setVerifiedMobile(mob);
    localStorage.setItem("agrinexa_mobile", mob);

    // If account details not directly passed (e.g. string or fallback), lookup from backend
    if (!farmer && mob) {
      try {
        const res = await apiFetch(`/api/farmers/by-mobile/${encodeURIComponent(mob)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.account_exists && data.farmer) {
            exists = true;
            complete = data.is_profile_complete;
            farmer = data.farmer;
          }
        }
      } catch (err) {
        console.warn("Could not query farmer by mobile:", err);
      }
    }

    if (exists && complete && farmer) {
      // 1. RETURNING FARMER WITH COMPLETE PROFILE -> RESTORE & NAVIGATE TO DASHBOARD DIRECTLY
      const restored = {
        id: farmer.id,
        farmerName: farmer.farmer_name,
        mobile: farmer.mobile,
        location: farmer.location,
        district: farmer.district,
        state: farmer.state,
        latitude: farmer.latitude,
        longitude: farmer.longitude,
        area: farmer.area,
        farmingMode: farmer.farming_mode || (farmer.sowing_date ? "already_sown" : "plan_before_sowing"),
        season: farmer.season,
        crop: farmer.active_crop || farmer.crop,
        sowingDate: farmer.active_sowing_date || farmer.sowing_date,
        preferredLanguage: farmer.preferred_language || "en",
        avatar: farmer.avatar || "default"
      };

      setFarmerDetails(restored);
      localStorage.setItem("agrinexa_farmer_id", farmer.id.toString());
      localStorage.setItem("agrinexa_mobile", farmer.mobile);

      const chosenLang = farmer.preferred_language || localStorage.getItem("agrinexa_language") || "en";
      localStorage.setItem("agrinexa_language", chosenLang);
      applyLanguage(chosenLang);
      setPreferredLanguage(chosenLang);

      setScreen("dashboard");
    } else if (exists && farmer) {
      // 2. RETURNING FARMER WITH INCOMPLETE PROFILE -> RESUME AT SETUP PRE-FILLED
      const partial = {
        id: farmer.id,
        farmerName: farmer.farmer_name || "",
        mobile: farmer.mobile,
        location: farmer.location || "",
        district: farmer.district || "",
        state: farmer.state || "Maharashtra",
        latitude: farmer.latitude,
        longitude: farmer.longitude,
        area: farmer.area || 1.0,
        farmingMode: farmer.farming_mode || null,
        season: farmer.season || "",
        crop: farmer.active_crop || farmer.crop || "",
        sowingDate: farmer.active_sowing_date || farmer.sowing_date || "",
        preferredLanguage: farmer.preferred_language || "en",
        avatar: farmer.avatar || "default"
      };

      setFarmerDetails(partial);
      localStorage.setItem("agrinexa_farmer_id", farmer.id.toString());
      localStorage.setItem("agrinexa_mobile", farmer.mobile);

      const chosenLang = farmer.preferred_language || localStorage.getItem("agrinexa_language") || "en";
      localStorage.setItem("agrinexa_language", chosenLang);
      applyLanguage(chosenLang);
      setPreferredLanguage(chosenLang);

      setScreen("setup");
    } else {
      // 3. NEW FARMER -> START ONBOARDING (LANGUAGE -> SETUP)
      setFarmerDetails(null);
      setScreen("language");
    }
  };

  const handleLanguageSelected = async (lang) => {
    localStorage.setItem("agrinexa_language", lang);
    applyLanguage(lang);
    setPreferredLanguage(lang);

    // If farmer already exists (returning user), go to dashboard
    if (farmerDetails) {
      // Persist language to database
      if (farmerDetails.id) {
        try {
          await apiFetch(`/api/farmers/${farmerDetails.id}/language`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ preferred_language: lang })
          });
        } catch (e) {
          console.warn("Could not save language to DB:", e);
        }
      }
      setScreen("dashboard");
    } else {
      setScreen("setup");
    }
  };

  const handleLanguageChange = async (lang) => {
    localStorage.setItem("agrinexa_language", lang);
    applyLanguage(lang);
    setPreferredLanguage(lang);

    // Persist to PostgreSQL if authenticated farmer
    if (farmerDetails?.id) {
      try {
        await apiFetch(`/api/farmers/${farmerDetails.id}/language`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ preferred_language: lang })
        });
      } catch (err) {
        console.warn("Could not persist language to backend:", err);
      }
    }
  };

  const handleReverify = (newMobile) => {
    setVerifiedMobile("");
    localStorage.removeItem("agrinexa_mobile");
    if (newMobile) {
      sessionStorage.setItem("agrinexa_pending_mobile", newMobile);
    }
    setScreen("login");
  };

  const handleSetupComplete = (details) => {
    setFarmerDetails(details);
    localStorage.setItem("agrinexa_farmer_id", details.id.toString());
    localStorage.setItem("agrinexa_mobile", details.mobile);
    if (details.preferredLanguage) {
      localStorage.setItem("agrinexa_language", details.preferredLanguage);
    }
    setScreen("dashboard");
  };

  const handleSignOut = () => {
    localStorage.removeItem("agrinexa_farmer_id");
    localStorage.removeItem("agrinexa_language");
    localStorage.removeItem("agrinexa_mobile");
    setFarmerDetails(null);
    setPreferredLanguage("");
    setVerifiedMobile("");
    setScreen("login");
  };


  // ==========================================
  // INITIALIZING SPLASH
  // ==========================================

  if (initializing) {
    return (
      <div className="onboarding-shell">
        <div className="onboarding-bg" aria-hidden="true" />
        <div className="onboarding-overlay" aria-hidden="true" />
        <div className="onboarding-content">
          <div className="app-init-splash">
            <div className="app-init-logo">
              <AgrinexaLogo height={120} alt={getTranslation(preferredLanguage || "en", "brandName")} style={{ margin: "0 auto 8px" }} />
              <h1>{getTranslation(preferredLanguage || "en", "brandName")}</h1>
              <p>{getTranslation(preferredLanguage || "en", "tagline")}</p>
            </div>
            <div className="app-init-loader">
              <div className="init-bar" />
            </div>
          </div>
        </div>
      </div>
    );
  }


  // ==========================================
  // ONBOARDING FLOW (Login, Language, Setup)
  // Shared persistent shell to avoid reloads/flickering
  // ==========================================

  if (screen !== "dashboard") {
    return (
      <div className="onboarding-shell">
        <div className="onboarding-bg" aria-hidden="true" />
        <div className="onboarding-overlay" aria-hidden="true" />
        <div className="onboarding-content">
          {screen === "login" && (
            <MobileLogin
              onVerified={handleOtpVerified}
            />
          )}

          {screen === "language" && (
            <LanguageSelection
              onLanguageSelect={handleLanguageSelected}
              mobile={verifiedMobile}
            />
          )}

          {screen === "setup" && (
            <FarmerSetup
              language={preferredLanguage || "en"}
              mobile={verifiedMobile}
              initialData={farmerDetails}
              onComplete={handleSetupComplete}
              onLanguageChange={handleLanguageChange}
              onReverify={handleReverify}
            />
          )}
        </div>
      </div>
    );
  }


  // ==========================================
  // SCREEN: MAIN DASHBOARD
  // ==========================================

  if (screen === "dashboard") {
    return (
      <Dashboard
        farmerDetails={farmerDetails}
        language={preferredLanguage || "en"}
        onLanguageChange={handleLanguageChange}
        onSignOut={handleSignOut}
      />
    );
  }


  // Fallback
  return null;
}


export default App;