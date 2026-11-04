"""
Agrinexa -- Rotation Advisor Comprehensive Test Suite
Tests all aspects of the Next Crop & Soil Recovery Advisor:
  1. Crop family classification and name normalization
  2. Specific & family-level rotation scoring rules
  3. Nutrient recovery & depletion assessment (measured vs estimated separation)
  4. Specific test: Pune, Maharashtra + Kharif maize + Rabi target season + not yet harvested
  5. Fallback Tier 1 (District history)
  6. Fallback Tier 2 (Maharashtra regional history) when district data is absent
  7. Fallback Tier 3 (Agronomic rules) when survey records are absent
  8. Missing soil and weather data handling
  9. Farmer and plot ownership checks
 10. API endpoint serialization and HTTP response schema
"""
import sys
import os
import math
import pandas as pd
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from crop_rotation_advisor import (
    compute_rotation_score,
    assess_nutrient_recovery,
    build_next_crop_recommendations,
    get_crop_family,
    normalise_crop_name,
    PRE_SOWING_CHECKLIST,
)
from crop_recommendation import clean_district_name, final_crop_recommendation
from database import SessionLocal
from models import Farmer, CropJourney

PASS = "[PASS]"
FAIL = "[FAIL]"
results = []

def check(test_name, condition, detail=""):
    status = PASS if condition else FAIL
    results.append((test_name, status, detail))
    print(f"{status} | {test_name}" + (f" | {detail}" if detail else ""))

# -- 1. CROP FAMILY CLASSIFICATION & NORMALIZATION ---------------------------
check("Soybean is Legume", get_crop_family("Soybean") == "Legume")
check("Maize is Cereal", get_crop_family("Maize") == "Cereal")
check("Cotton is Cash Crop", get_crop_family("Cotton") == "Cash Crop")
check("Tur is Legume", get_crop_family("Tur") == "Legume")
check("Rice is Cereal", get_crop_family("Rice") == "Cereal")
check("Arhar/Tur normalises to Tur", normalise_crop_name("Arhar/Tur") == "Tur")
check("Cotton(lint) normalises to Cotton", normalise_crop_name("Cotton(lint)") == "Cotton")
check("Soyabean normalises to Soybean", normalise_crop_name("Soyabean") == "Soybean")
check("Chickpea normalises to Gram", normalise_crop_name("Chickpea") == "Gram")

# -- 2. DISTRICT NORMALIZATION -----------------------------------------------
check("Pune, Maharashtra normalises to pune", clean_district_name("Pune, Maharashtra") == "pune")
check("Pune, Maharashtra, India normalises to pune", clean_district_name("Pune, Maharashtra, India") == "pune")
check("Pune District normalises to pune", clean_district_name("Pune District") == "pune")
check("PUNE normalises to pune", clean_district_name("PUNE") == "pune")
check("Ahilyanagar normalises to ahmednagar", clean_district_name("Ahilyanagar") == "ahmednagar")
check("Chhatrapati Sambhajinagar normalises to aurangabad", clean_district_name("Chhatrapati Sambhajinagar") == "aurangabad")

# -- 3. SPECIFIC ROTATION RULES -----------------------------------------------
# Maize -> Soybean
r = compute_rotation_score("Maize", "Soybean", "Cereal", "Legume")
check("Maize->Soybean specific rule exists", r["rotation_rule_type"] == "specific")
check("Maize->Soybean has positive boost", r["rotation_boost"] > 0, f"boost={r['rotation_boost']}")
check("Maize->Soybean benefits list exists", len(r.get("benefits", [])) > 0)
check("Maize->Soybean risks list exists", len(r.get("risks", [])) > 0)

# Maize -> Gram
r = compute_rotation_score("Maize", "Gram", "Cereal", "Legume")
check("Maize->Gram positive rotation", r["rotation_boost"] > 0, f"boost={r['rotation_boost']}")

# Cotton -> Soybean
r = compute_rotation_score("Cotton", "Soybean", "Cash Crop", "Legume")
check("Cotton->Soybean specific rule", r["rotation_rule_type"] == "specific")
check("Cotton->Soybean high boost >=20", r["rotation_boost"] >= 20, f"boost={r['rotation_boost']}")

# Maize -> Wheat (consecutive cereals)
r = compute_rotation_score("Maize", "Wheat", "Cereal", "Cereal")
check("Maize->Wheat negative or penalty", r["rotation_boost"] <= 0, f"boost={r['rotation_boost']}")

# Sugarcane -> Soybean
r = compute_rotation_score("Sugarcane", "Soybean", "Cash Crop", "Legume")
check("Sugarcane->Soybean highest boost", r["rotation_boost"] >= 20, f"boost={r['rotation_boost']}")

# Family-level fallback
r = compute_rotation_score("Chickpea", "Jowar", "Legume", "Cereal")
check("Legume->Cereal positive boost", r["rotation_boost"] > 0, f"boost={r['rotation_boost']}")

# Consecutive legumes
r = compute_rotation_score("Moong", "Gram", "Legume", "Legume")
check("Consecutive legumes negative boost", r["rotation_boost"] < 0, f"boost={r['rotation_boost']}")

# -- 4. NUTRIENT RECOVERY ASSESSMENT -----------------------------------------
# After Maize (high N and K consumer, not yet harvested)
na_prov = assess_nutrient_recovery("Maize", "Soybean", "Pune, Maharashtra", is_provisional=True)
check("Maize nutrient assessment has provisional flag", na_prov["is_provisional"] == True)
check("Maize->Soybean: N concern present", any(c["nutrient"].startswith("Nitrogen") for c in na_prov["estimated_nutrient_concerns"]))
check("Maize->Soybean: K concern present", any(c["nutrient"].startswith("Potassium") for c in na_prov["estimated_nutrient_concerns"]))
check("Nutrient assessment has disclaimer", bool(na_prov.get("important_disclaimer")))
check("Soil test is always recommended", na_prov["soil_testing_recommended"] == True)
check("Measured deficiencies cleanly separated from estimates", isinstance(na_prov["measured_deficiencies"], list))

# After Soybean (legume, N-fixing)
na_soy = assess_nutrient_recovery("Soybean", "Cotton", "Nashik")
check("Soybean->Cotton: positive factor from legume N-fix", len(na_soy["positive_soil_factors"]) > 0)
check("Cotton next-crop needs are High", na_soy["next_crop_nutrient_needs"]["N_requirement"] == "High")

# Missing previous crop info (edge case)
na_missing = assess_nutrient_recovery("UnknownCrop", "Rice", "Amravati")
check("Missing crop handled gracefully", isinstance(na_missing, dict))

# -- 5. SPECIFIC USER CASE: Pune, Maharashtra + Kharif Maize + Rabi (Not Harvested) --
class MockJourney:
    def __init__(self, crop="Maize", season="Kharif", district="Pune, Maharashtra", harvested=False):
        self.id = 18
        self.farmer_id = 21
        self.crop_name = crop
        self.season = season
        self.district = district
        self.plot_name = "Main Farm Plot"
        self.area = 1.5
        self.sowing_date = date(2026, 6, 15)
        self.estimated_harvest_date = date(2026, 10, 20)
        self.actual_harvest_date = date(2026, 10, 20) if harvested else None
        self.actual_yield_kg = 3500 if harvested else None
        self.status = "Completed" if harvested else "Active"
        self.notes = "Test cycle"

class MockFarmer:
    def __init__(self, district="Pune, Maharashtra"):
        self.id = 21
        self.farmer_name = "Jagdish Darode"
        self.district = district
        self.location = district
        self.state = "Maharashtra"
        self.area = 1.5

mock_j = MockJourney(crop="Maize", season="Kharif", district="Pune, Maharashtra", harvested=False)
mock_f = MockFarmer(district="Pune, Maharashtra")

res_pune_maize = build_next_crop_recommendations(
    farmer_id=21,
    prev_journey=mock_j,
    farmer=mock_f,
    next_season="Rabi"
)

check("Pune Kharif Maize -> Rabi status is provisional", res_pune_maize["status"] == "provisional")
check("Pune Kharif Maize -> Rabi is_provisional flag is True", res_pune_maize["is_provisional"] == True)
check("Pune Kharif Maize -> Rabi returns recommendations", len(res_pune_maize["recommendations"]) == 3)
check("Pune Kharif Maize -> Rabi returns alternatives", len(res_pune_maize["alternatives"]) >= 2)
check("Pune Kharif Maize evidence source is district_history", res_pune_maize["recommendations"][0]["evidence_source"] == "district_history")
check("Pune Kharif Maize top pick is Gram or Wheat", res_pune_maize["recommendations"][0]["crop"] in ["Gram", "Wheat"])
check("Provisional notice is present", bool(res_pune_maize.get("provisional_notice")))

# Check that every candidate has required fields
first_rec = res_pune_maize["recommendations"][0]
for field in ["crop", "crop_image", "crop_family", "sowing_window", "final_score",
              "rotation_reason", "rotation_benefits", "rotation_risks",
              "soil_suitability", "weather_suitability", "evidence_source", "confidence_level",
              "missing_factors"]:
    check(f"Candidate contains field '{field}'", field in first_rec)

# -- 6. TIER 2: REGIONAL FALLBACK WHEN DISTRICT DATA IS ABSENT -----------------
mock_j_unknown_dist = MockJourney(crop="Maize", season="Kharif", district="UnrecordedDistrict123", harvested=False)
mock_f_unknown_dist = MockFarmer(district="UnrecordedDistrict123")

res_regional = build_next_crop_recommendations(
    farmer_id=21,
    prev_journey=mock_j_unknown_dist,
    farmer=mock_f_unknown_dist,
    next_season="Rabi"
)
check("Regional fallback status is valid", res_regional["status"] in ["provisional", "success"])
check("Regional fallback returns recommendations", len(res_regional["recommendations"]) > 0)
check("Regional fallback evidence is regional_history", res_regional["recommendations"][0]["evidence_source"] == "regional_history")

# -- 7. TIER 3: AGRONOMIC RULES FALLBACK FOR UNRECORDED SEASON ----------------
res_agronomic = build_next_crop_recommendations(
    farmer_id=21,
    prev_journey=mock_j,
    farmer=mock_f,
    next_season="LateWinterSpecial"
)
check("Agronomic fallback returns recommendations", len(res_agronomic["recommendations"]) > 0)
check("Agronomic fallback evidence is agronomic_rules", res_agronomic["recommendations"][0]["evidence_source"] == "agronomic_rules")

# -- 8. HARVESTED CROP CASE (CONFIRMED) ---------------------------------------
mock_j_harvested = MockJourney(crop="Maize", season="Kharif", district="Pune, Maharashtra", harvested=True)
res_harvested = build_next_crop_recommendations(
    farmer_id=21,
    prev_journey=mock_j_harvested,
    farmer=mock_f,
    next_season="Rabi"
)
check("Harvested crop status is success", res_harvested["status"] == "success")
check("Harvested crop is_provisional is False", res_harvested["is_provisional"] == False)
check("Harvested crop provisional_notice is None", res_harvested.get("provisional_notice") is None)

# -- 9. API ENDPOINT & SERIALIZATION (NO NaN CRASHES) -------------------------
from fastapi.testclient import TestClient
try:
    from main import app
    client = TestClient(app)

    # 404 on invalid farmer
    resp_404 = client.get("/api/rotation-advisor/99999")
    check("API /rotation-advisor/99999 returns 404", resp_404.status_code == 404)

    # Ownership check: journey not belonging to farmer
    resp_owner = client.get("/api/rotation-advisor/2/journey/18")
    check("API journey ownership mismatch returns 404", resp_owner.status_code == 404)

    # Valid farmer 21 call with journey 18
    resp_valid = client.get("/api/rotation-advisor/21/journey/18")
    check("API /rotation-advisor/21/journey/18 returns 200", resp_valid.status_code == 200)

    # Check JSON response contains no NaN and deserializes cleanly
    data = resp_valid.json()
    check("API JSON contains status", "status" in data)
    check("API JSON contains recommendations", len(data.get("recommendations", [])) > 0)
    check("API JSON contains alternatives", len(data.get("alternatives", [])) > 0)
    check("API JSON recommendations have valid scores", all(isinstance(r["final_score"], (int, float)) for r in data["recommendations"]))

    # API docs check
    resp_docs = client.get("/openapi.json")
    check("OpenAPI docs list rotation-advisor routes", "/api/rotation-advisor/{farmer_id}" in resp_docs.text)

except Exception as e:
    check("FastAPI client test execution", False, str(e))

# -- SUMMARY ------------------------------------------------------------------
passed = sum(1 for _, s, _ in results if s == PASS)
failed = sum(1 for _, s, _ in results if s == FAIL)
print(f"\n{'='*60}")
print(f"TOTAL: {passed} passed, {failed} failed out of {len(results)} tests")
print(f"{'='*60}")
sys.exit(0 if failed == 0 else 1)
