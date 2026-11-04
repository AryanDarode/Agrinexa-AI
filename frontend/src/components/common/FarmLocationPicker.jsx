import React, { useState, useEffect, useRef, useCallback } from "react";
import { MapPinIcon, CheckIcon, XIcon, ShieldCheckIcon, AlertTriangleIcon } from "./Icons";
import { apiFetch } from "../../utils/apiConfig";
import { getTranslation } from "../../translations";

// Master list of popular Maharashtra districts for quick-tap chips & offline fallback
const POPULAR_DISTRICTS = [
  { name: "Pune", official: "Pune", mr: "पुणे", hi: "पुणे", state: "Maharashtra", lat: 18.5204, lon: 73.8567 },
  { name: "Nashik", official: "Nashik", mr: "नाशिक", hi: "नासिक", state: "Maharashtra", lat: 19.9975, lon: 73.7898 },
  { name: "Kolhapur", official: "Kolhapur", mr: "कोल्हापूर", hi: "कोल्हापुर", state: "Maharashtra", lat: 16.7050, lon: 74.2433 },
  { name: "Ahmednagar", official: "Ahilyanagar", mr: "अहिल्यानगर (अहमदनगर)", hi: "अहिल्यानगर (अहमदनगर)", state: "Maharashtra", lat: 19.0952, lon: 74.7496 },
  { name: "Aurangabad", official: "Chhatrapati Sambhajinagar", mr: "छत्रपती संभाजीनगर", hi: "छत्रपति संभाजीनगर", state: "Maharashtra", lat: 19.8762, lon: 75.3433 },
  { name: "Satara", official: "Satara", mr: "सातारा", hi: "सतारा", state: "Maharashtra", lat: 17.6805, lon: 73.9997 },
  { name: "Solapur", official: "Solapur", mr: "सोलापूर", hi: "सोलापुर", state: "Maharashtra", lat: 17.6599, lon: 75.9064 },
  { name: "Nagpur", official: "Nagpur", mr: "नागपूर", hi: "नागपुर", state: "Maharashtra", lat: 21.1458, lon: 79.0882 },
  { name: "Amravati", official: "Amravati", mr: "अमरावती", hi: "अमरावती", state: "Maharashtra", lat: 20.9320, lon: 77.7523 },
  { name: "Jalgaon", official: "Jalgaon", mr: "जळगाव", hi: "जलगांव", state: "Maharashtra", lat: 21.0077, lon: 75.5626 },
  { name: "Nanded", official: "Nanded", mr: "नांदेड", hi: "नांदेड़", state: "Maharashtra", lat: 19.1383, lon: 77.3210 },
  { name: "Sangli", official: "Sangli", mr: "सांगली", hi: "सांगली", state: "Maharashtra", lat: 16.8524, lon: 74.5815 },
];

export default function FarmLocationPicker({
  value,
  onChange,
  language = "en",
  error = "",
  compact = false
}) {
  const isMr = language === "mr";
  const isHi = language === "hi";

  // Active sub-mode / view: "both" | "search" | "confirming_gps"
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [detectedLocation, setDetectedLocation] = useState(null);

  // Search autocomplete state
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounceTimerRef = useRef(null);

  // -------------------------------------------------------------
  // Click outside listener for dropdown
  // -------------------------------------------------------------
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // -------------------------------------------------------------
  // Autocomplete search handler
  // -------------------------------------------------------------
  const fetchSuggestions = useCallback(async (q) => {
    if (!q || !q.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    try {
      setIsSearching(true);
      const res = await apiFetch(`/api/districts/search?q=${encodeURIComponent(q.trim())}&limit=12`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data);
        setIsOpen(data.length > 0);
      }
    } catch (err) {
      console.warn("District search API error, filtering popular fallback:", err);
      // Client-side fallback
      const cleanQ = q.toLowerCase().trim();
      const localMatches = POPULAR_DISTRICTS.filter(
        d => d.name.toLowerCase().includes(cleanQ) ||
             d.official.toLowerCase().includes(cleanQ) ||
             (d.mr && d.mr.includes(cleanQ)) ||
             (d.hi && d.hi.includes(cleanQ))
      );
      setSearchResults(localMatches);
      setIsOpen(localMatches.length > 0);
    } finally {
      setIsSearching(false);
      setHighlightedIndex(-1);
    }
  }, []);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setGeoError("");

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (val.trim().length > 0) {
      debounceTimerRef.current = setTimeout(() => {
        fetchSuggestions(val);
      }, 150);
    } else {
      setSearchResults([]);
      setIsOpen(false);
    }
  };

  // -------------------------------------------------------------
  // Keyboard navigation inside dropdown
  // -------------------------------------------------------------
  const handleKeyDown = (e) => {
    if (!isOpen || searchResults.length === 0) {
      if (e.key === "ArrowDown" && query.trim()) {
        fetchSuggestions(query);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < searchResults.length) {
        handleSelectDistrict(searchResults[highlightedIndex]);
      } else if (searchResults.length > 0) {
        handleSelectDistrict(searchResults[0]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  // -------------------------------------------------------------
  // District Selection Handlers
  // -------------------------------------------------------------
  const handleSelectDistrict = (item) => {
    const districtName = item.official_name || item.official || item.name;
    const stateName = item.state || "Maharashtra";
    const locString = `${districtName}, ${stateName}`;

    onChange({
      district: item.name || districtName,
      official_name: districtName,
      state: stateName,
      latitude: item.lat || null,
      longitude: item.lon || null,
      location: locString,
      source: "manual_search",
      has_yield_data: item.has_yield_data ?? true,
      soil_type: item.soil_type || "Regional Soil Profile"
    });

    setQuery("");
    setSearchResults([]);
    setIsOpen(false);
    setGeoError("");
    setDetectedLocation(null);
  };

  // -------------------------------------------------------------
  // OPTION A: Browser Geolocation API + Reverse Geocoding
  // -------------------------------------------------------------
  const handleUseCurrentLocation = () => {
    setGeoError("");
    setDetectedLocation(null);

    if (!navigator.geolocation) {
      setGeoError(
        isMr
          ? "तुमच्या ब्राऊझरमध्ये जीपीएस/लोकेशन सुविधा उपलब्ध नाही. कृपया खालील शोध पेटीतून जिल्हा निवडा."
          : isHi
          ? "आपके ब्राउज़र में स्थान सुविधा उपलब्ध नहीं है। कृपया नीचे से जिला खोजें।"
          : "Geolocation is not supported by your browser. Please search your district manually below."
      );
      return;
    }

    setGeoLoading(true);

    // Helper to process coords and reverse geocode via backend
    const processPosition = async (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      try {
        const res = await apiFetch(
          `/api/districts/reverse-geocode?lat=${latitude}&lon=${longitude}`
        );

        if (!res.ok) {
          throw new Error(`Reverse geocode HTTP error ${res.status}`);
        }

        const data = await res.json();
        const detectedDistrict = data.district || "Pune";
        const detectedState = data.state || "Maharashtra";

        const detectedObj = {
          district: detectedDistrict,
          official_name: data.district_display || detectedDistrict,
          state: detectedState,
          latitude: Number(latitude.toFixed(4)),
          longitude: Number(longitude.toFixed(4)),
          accuracy: accuracy ? Math.round(accuracy) : null,
          location: `${data.district_display || detectedDistrict}, ${detectedState}`,
          source: data.source || "gps_live",
          has_yield_data: data.has_yield_data ?? true,
          soil_type: data.soil_type || "Regional Soil Profile",
          display_name: data.display_name || `${detectedDistrict}, ${detectedState}`
        };

        setDetectedLocation(detectedObj);
      } catch (err) {
        console.error("Reverse geocoding error:", err);
        // Offline mathematical closest district fallback
        let closest = POPULAR_DISTRICTS[0];
        let minDist = Infinity;
        for (const dist of POPULAR_DISTRICTS) {
          const dlat = dist.lat - latitude;
          const dlon = dist.lon - longitude;
          const d = dlat * dlat + dlon * dlon;
          if (d < minDist) {
            minDist = d;
            closest = dist;
          }
        }

        const fallbackObj = {
          district: closest.name,
          official_name: closest.official || closest.name,
          state: closest.state || "Maharashtra",
          latitude: Number(latitude.toFixed(4)),
          longitude: Number(longitude.toFixed(4)),
          accuracy: accuracy ? Math.round(accuracy) : null,
          location: `${closest.official || closest.name}, ${closest.state || "Maharashtra"}`,
          source: "offline_proximity",
          has_yield_data: true,
          soil_type: "Regional Soil Profile",
          display_name: `${closest.official || closest.name}, ${closest.state || "Maharashtra"}`
        };

        setDetectedLocation(fallbackObj);
      } finally {
        setGeoLoading(false);
      }
    };

    // Error handling with graceful low-accuracy retry
    const handleGeoError = (error, isRetry = false) => {
      // If high accuracy timed out or was unavailable on laptop/desktop, retry once with standard accuracy
      if (!isRetry && (error.code === error.TIMEOUT || error.code === error.POSITION_UNAVAILABLE)) {
        navigator.geolocation.getCurrentPosition(
          processPosition,
          (err2) => handleGeoError(err2, true),
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
        );
        return;
      }

      setGeoLoading(false);
      let msg = "";
      switch (error.code) {
        case error.PERMISSION_DENIED:
          msg = isMr
            ? "स्थान परवानगी नाकारली गेली. कृपया ब्राऊझर सेटिंगमध्ये परवानगी द्या किंवा खाली जिल्हा निवडा."
            : isHi
            ? "स्थान अनुमति अस्वीकृत। कृपया ब्राउज़र में अनुमति दें या नीचे अपना जिला खोजें।"
            : "Location permission denied. Please allow location access or search your district manually below.";
          break;
        case error.POSITION_UNAVAILABLE:
          msg = isMr
            ? "जीपीएस सिग्नल उपलब्ध नाही. कृपया खालील शोध पेटीतून जिल्हा निवडा."
            : isHi
            ? "जीपीएस सिग्नल उपलब्ध नहीं है। कृपया नीचे से जिला चुनें।"
            : "GPS position unavailable. Please search and select your district manually below.";
          break;
        case error.TIMEOUT:
          msg = isMr
            ? "स्थान शोधण्याची वेळ संपली. कृपया पुन्हा प्रयत्न करा किंवा खालील यादीतून निवडा."
            : isHi
            ? "स्थान अनुरोध का समय समाप्त। कृपया पुनः प्रयास करें या नीचे से चुनें।"
            : "Location request timed out. Please retry or choose your district below.";
          break;
        default:
          msg = isMr
            ? "स्थान मिळवताना अनपेक्षित त्रुटी आली. कृपया खालील शोध पेटी वापरा."
            : isHi
            ? "स्थान प्राप्त करने में त्रुटि। कृपया नीचे से अपना जिला चुनें।"
            : "Unable to detect location. Please search your district manually below.";
      }
      setGeoError(msg);
    };

    // First attempt: High accuracy with 8s timeout
    navigator.geolocation.getCurrentPosition(
      processPosition,
      (err) => handleGeoError(err, false),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleConfirmGpsLocation = () => {
    if (detectedLocation) {
      onChange(detectedLocation);
      setDetectedLocation(null);
    }
  };

  const handleClearLocation = () => {
    onChange({
      district: "",
      official_name: "",
      state: "Maharashtra",
      latitude: null,
      longitude: null,
      location: "",
      source: "none"
    });
    setDetectedLocation(null);
    setGeoError("");
  };

  const currentDistrict = value?.official_name || value?.district || (value?.location ? value.location.split(",")[0].trim() : "");
  const currentState = value?.state || (value?.location && value.location.includes(",") ? value.location.split(",")[1].trim() : "Maharashtra");
  const hasSelection = Boolean(currentDistrict);

  return (
    <div className={`farm-location-picker ${compact ? "compact" : ""}`}>
      {/* ------------------------------------------------------------- */}
      {/* ACTIVE CONFIRMED FARM LOCATION DISPLAY */}
      {/* ------------------------------------------------------------- */}
      {hasSelection && (
        <div className="location-confirmed-card">
          <div className="location-confirmed-header">
            <div className="location-confirmed-badge">
              <ShieldCheckIcon size={16} />
              <span>
                {value.source === "gps_live"
                  ? getTranslation(language, "verifiedGpsLocation")
                  : getTranslation(language, "confirmedFarmLocation")}
              </span>
            </div>
            <button
              type="button"
              className="location-change-btn"
              onClick={handleClearLocation}
              title={getTranslation(language, "changeLocation")}
            >
              <span>{getTranslation(language, "changeLocation")}</span>
              <XIcon size={14} />
            </button>
          </div>

          <div className="location-confirmed-body">
            <div className="location-pin-wrap">
              <MapPinIcon size={22} className="location-pin-icon" />
            </div>
            <div className="location-confirmed-details">
              <h4 className="location-confirmed-name">
                {currentDistrict}
                <span className="location-confirmed-state">, {currentState}</span>
              </h4>
              <div className="location-confirmed-meta">
                {value.latitude && value.longitude && (
                  <span className="location-coord-badge">
                    🎯 {Number(value.latitude).toFixed(4)}°, {Number(value.longitude).toFixed(4)}°
                  </span>
                )}
                <span className="location-coverage-badge">
                  ✓ {getTranslation(language, "weatherDataAvailable")}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SEAMLESS LOCATION SELECTION (When no location chosen or changing) */}
      {/* ------------------------------------------------------------- */}
      {!hasSelection && (
        <div className="location-picker-container">
          {/* Prominent but compact GPS Action */}
          <button
            type="button"
            className={`location-gps-action ${geoLoading ? "loading" : ""}`}
            onClick={handleUseCurrentLocation}
            disabled={geoLoading}
          >
            <div className="location-gps-icon-circle">
              <MapPinIcon size={20} />
            </div>
            <div className="location-gps-content">
              <span className="location-gps-title">
                {geoLoading
                  ? getTranslation(language, "detectingLocation")
                  : getTranslation(language, "useCurrentLocation")}
              </span>
            </div>
            {geoLoading && <span className="location-spinner" />}
          </button>

          {/* GPS Detected Confirmation Box */}
          {detectedLocation && (
            <div className="gps-detection-result">
              <div className="gps-detection-content">
                <div className="gps-detection-icon">📍</div>
                <div className="gps-detection-info">
                  <span className="gps-detection-label">
                    {getTranslation(language, "detectedLocationLabel")}
                  </span>
                  <strong className="gps-detection-val">
                    {detectedLocation.official_name}, {detectedLocation.state}
                  </strong>
                  <div className="gps-coords-row">
                    <span>Lat: {detectedLocation.latitude}°</span>
                    <span>Lon: {detectedLocation.longitude}°</span>
                  </div>
                </div>
              </div>

              <div className="gps-detection-actions">
                <button
                  type="button"
                  className="gps-confirm-btn"
                  onClick={handleConfirmGpsLocation}
                >
                  <CheckIcon size={16} />
                  <span>{getTranslation(language, "confirmLocationBtn")}</span>
                </button>
                <button
                  type="button"
                  className="gps-cancel-btn"
                  onClick={() => setDetectedLocation(null)}
                >
                  <span>{getTranslation(language, "dismissBtn")}</span>
                </button>
              </div>
            </div>
          )}

          {/* Subtle "Or select manually" divider */}
          <div className="location-manual-divider">
            <span>{getTranslation(language, "orSelectManually")}</span>
          </div>

          {/* Manual Autocomplete Search */}
          <div className="location-manual-search">
            <div className="location-search-input-wrap">
              <span className="location-search-icon">🔍</span>
              <input
                ref={searchInputRef}
                type="text"
                className="location-search-input"
                placeholder={getTranslation(language, "searchDistrictPlaceholder")}
                value={query}
                onChange={handleQueryChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (query.trim() && searchResults.length > 0) setIsOpen(true);
                }}
              />
              {query && (
                <button
                  type="button"
                  className="location-search-clear"
                  onClick={() => {
                    setQuery("");
                    setSearchResults([]);
                    setIsOpen(false);
                    searchInputRef.current?.focus();
                  }}
                  title={getTranslation(language, "dismissBtn")}
                >
                  <XIcon size={14} />
                </button>
              )}
              {isSearching && <span className="location-spinner" />}
            </div>

            {/* Dropdown Suggestions */}
            {isOpen && searchResults.length > 0 && (
              <ul ref={dropdownRef} className="location-suggestions-dropdown" role="listbox">
                {searchResults.map((item, index) => {
                  const isHighlighted = index === highlightedIndex;
                  const localizedName = isMr ? item.mr : isHi ? item.hi : null;
                  const displayName = item.official_name || item.official || item.name;

                  return (
                    <li
                      key={item.id || `${item.name}-${index}`}
                      role="option"
                      aria-selected={isHighlighted}
                      className={`location-suggestion-item ${isHighlighted ? "highlighted" : ""}`}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => handleSelectDistrict(item)}
                    >
                      <div className="suggestion-main">
                        <MapPinIcon size={16} className="suggestion-pin" />
                        <div className="suggestion-text">
                          <span className="suggestion-name">
                            {displayName}
                            {item.official_name && item.official_name !== item.name && (
                              <span className="suggestion-alias"> ({item.name})</span>
                            )}
                          </span>
                          {localizedName && (
                            <span className="suggestion-local">{localizedName}</span>
                          )}
                        </div>
                      </div>

                      <div className="suggestion-meta">
                        <span className="suggestion-state">{item.state}</span>
                        {item.has_yield_data && (
                          <span className="suggestion-badge" title="Agricultural dataset & soil profile available">
                            ✓ {getTranslation(language, "weatherDataAvailable")}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Error Banners */}
      {(geoError || error) && (
        <div className="location-error-alert" role="alert">
          <AlertTriangleIcon size={18} />
          <span>{geoError || error}</span>
        </div>
      )}
    </div>
  );
}
