"""
Agrinexa — Next Crop & Soil Recovery Advisor
============================================
Recommends suitable next crops for a farmer's plot based on:
  - Previous crop history (CropJourney records, both completed and active/provisional)
  - Crop rotation principles (family-based, agronomic compatibility)
  - 3-Tier evidence hierarchy:
      Tier 1: Verified local district historical records
      Tier 2: Validated Maharashtra regional historical survey records
      Tier 3: Agronomic-rule-based fallback & regional crop calendar
  - Target season and sowing window
  - District-level soil profile estimate
  - Previous crop harvest confirmation status (provisional vs confirmed)

HONEST DISCLAIMERS (enforced throughout):
  - Soil values are regional estimates, NOT lab-tested field measurements.
  - Nutrient depletion figures are agronomic generalizations, NOT measured removals.
  - Rotation scores are relative suitability rankings, NOT yield probabilities.
  - A certified soil test is always recommended before fertilizer application.
  - No market-price predictions are made.
"""

from datetime import date, datetime
from typing import Optional, List, Dict, Any, Tuple

from fastapi import APIRouter, HTTPException, Query, status
from database import SessionLocal
from models import Farmer, CropJourney

from crop_recommendation import (
    final_crop_recommendation,
    get_soil_profile_by_color,
    get_soil_score,
    clean_district_name,
    SCORE_DISCLAIMER,
    REGIONAL_AGRICULTURAL_CALENDAR,
)

import math
import pandas as pd

router = APIRouter(prefix="/api/rotation-advisor", tags=["Next Crop Advisor"])

def _safe_float(val: Any, default: Optional[float] = None) -> Optional[float]:
    if val is None or pd.isna(val):
        return default
    try:
        f = float(val)
        if math.isnan(f) or math.isinf(f):
            return default
        return f
    except (ValueError, TypeError):
        return default


# ============================================================================
# CROP FAMILY CLASSIFICATION
# ============================================================================

CROP_FAMILIES = {
    # Legumes — nitrogen-fixing, improve soil structure, short residue
    "Tur": "Legume",
    "Arhar/Tur": "Legume",
    "Moong": "Legume",
    "Moong(Green Gram)": "Legume",
    "Urad": "Legume",
    "Gram": "Legume",
    "Chickpea": "Legume",
    "Groundnut": "Legume",
    "Soybean": "Legume",
    "Soyabean": "Legume",
    "Masoor": "Legume",

    # Cereals — heavy nitrogen consumers, fibrous root systems
    "Rice": "Cereal",
    "Maize": "Cereal",
    "Jowar": "Cereal",
    "Wheat": "Cereal",
    "Bajra": "Cereal",
    "Small millets": "Cereal",
    "Barley": "Cereal",

    # Cash Crops — exhaustive feeders, deep roots, long season
    "Cotton": "Cash Crop",
    "Cotton(lint)": "Cash Crop",
    "Sugarcane": "Cash Crop",
    "Tobacco": "Cash Crop",

    # Oilseeds — moderate feeders, high sulphur/potassium need
    "Sunflower": "Oilseed",
    "Safflower": "Oilseed",
    "Linseed": "Oilseed",
    "Sesamum": "Oilseed",
    "Rapeseed &Mustard": "Oilseed",
    "Mustard": "Oilseed",
    "Castor seed": "Oilseed",

    # Vegetables & Spices — shallow roots, high pest sensitivity
    "Onion": "Vegetable",
    "Potato": "Vegetable",
    "Tomato": "Vegetable",
    "Turmeric": "Spice",
    "Ginger": "Spice",
    "Garlic": "Spice",
}

# ============================================================================
# CROP NUTRIENT DEMAND & REMOVAL PROFILES
# ============================================================================

CROP_NUTRIENT_DEMAND = {
    "Soybean":   {"N": "Low",    "P": "Medium", "K": "Medium", "notes": "Nitrogen-fixing legume; leaves beneficial residual nitrogen for following cereal."},
    "Soyabean":  {"N": "Low",    "P": "Medium", "K": "Medium", "notes": "Nitrogen-fixing legume; leaves beneficial residual nitrogen for following cereal."},
    "Cotton":    {"N": "High",   "P": "High",   "K": "High",   "notes": "Deep-rooted heavy feeder. Depletes subsoil nutrients and moisture extensively."},
    "Rice":      {"N": "High",   "P": "Medium", "K": "High",   "notes": "High nitrogen and potassium consumer. Puddling degrades soil physical structure."},
    "Wheat":     {"N": "High",   "P": "Medium", "K": "High",   "notes": "High nitrogen and potassium demand. Requires balanced NPK replenishment."},
    "Maize":     {"N": "High",   "P": "Medium", "K": "High",   "notes": "Heavy consumer of Nitrogen and Potassium. Phosphorus removal is moderate. Not all nutrients are depleted equally."},
    "Sugarcane": {"N": "High",   "P": "High",   "K": "High",   "notes": "Extremely exhaustive perennial crop. Depletes micronutrients and soil organic matter."},
    "Tur":       {"N": "Low",    "P": "Medium", "K": "Low",    "notes": "Deep taproot breaks subsoil plough pan; fixes substantial atmospheric nitrogen."},
    "Gram":      {"N": "Low",    "P": "Medium", "K": "Low",    "notes": "Low nutrient demand, fixes atmospheric nitrogen; ideal post-monsoon sequence."},
    "Chickpea":  {"N": "Low",    "P": "Medium", "K": "Low",    "notes": "Low nutrient demand, fixes atmospheric nitrogen; ideal post-monsoon sequence."},
    "Moong":     {"N": "Low",    "P": "Low",    "K": "Low",    "notes": "Short-duration pulse; enriches soil nitrogen, leaves light organic residue."},
    "Urad":      {"N": "Low",    "P": "Low",    "K": "Low",    "notes": "Short-duration pulse; useful soil cover and nitrogen-fixing restorer."},
    "Groundnut": {"N": "Low",    "P": "Medium", "K": "Medium", "notes": "Legume; fixes nitrogen, leaves loose friable soil structure after digging."},
    "Jowar":     {"N": "Medium", "P": "Medium", "K": "Medium", "notes": "Moderate feeder; drought hardy, deep root system utilizes residual moisture."},
    "Bajra":     {"N": "Medium", "P": "Low",    "K": "Medium", "notes": "Low-to-moderate nutrient demand; highly drought-resistant cereal."},
    "Sunflower": {"N": "Medium", "P": "Medium", "K": "High",   "notes": "Deep taproot scavenges moisture; heavy potassium and boron consumer."},
    "Safflower": {"N": "Medium", "P": "Medium", "K": "Medium", "notes": "Deep thorny taproot; excellent for extracting deep subsoil moisture."},
    "Linseed":   {"N": "Low",    "P": "Medium", "K": "Low",    "notes": "Low demand oilseed; well suited to cool dry Rabi periods."},
    "Sesamum":   {"N": "Low",    "P": "Low",    "K": "Low",    "notes": "Low nutrient demand; light feeder suitable for residual soils."},
    "Onion":     {"N": "Medium", "P": "High",   "K": "High",   "notes": "Shallow rooted; requires high available phosphorus, potassium, and sulphur."},
}

# ============================================================================
# ROTATION RULES & BENEFIT/RISK MAPPINGS
# ============================================================================

ROTATION_BENEFIT = {
    ("Cereal", "Legume"): {
        "score_boost": 20,
        "reason": "Legumes fix atmospheric nitrogen, restoring soil depleted by cereals, while breaking pest cycles.",
    },
    ("Cash Crop", "Legume"): {
        "score_boost": 22,
        "reason": "Legumes rejuvenate exhausted soil after heavy cash crops, breaking bollworm and root pest cycles.",
    },
    ("Legume", "Cereal"): {
        "score_boost": 15,
        "reason": "Cereals efficiently utilize residual nitrogen left by legumes, benefiting from improved soil structure.",
    },
    ("Legume", "Cash Crop"): {
        "score_boost": 12,
        "reason": "Cash crops benefit from nitrogen-rich soil left by legumes; ensure sufficient moisture before sowing.",
    },
    ("Legume", "Oilseed"): {
        "score_boost": 10,
        "reason": "Oilseeds utilize residual soil fertility from legumes; good disease-break sequence.",
    },
    ("Cereal", "Oilseed"): {
        "score_boost": 8,
        "reason": "Oilseeds break cereal root-disease cycles; sunflower and safflower utilize deep subsoil moisture.",
    },
    ("Cereal", "Cereal"): {
        "score_boost": -5,
        "reason": "Successive cereals draw from the same root zone and nutrient reserves, increasing pest and pathogen risks.",
    },
    ("Cash Crop", "Cash Crop"): {
        "score_boost": -12,
        "reason": "Monocropping cash crops severely exhausts specific nutrients, degrades structure, and multiplies soil pathogens.",
    },
    ("Legume", "Legume"): {
        "score_boost": -8,
        "reason": "Consecutive legumes increase soil-borne fungal pathogens (Fusarium, Rhizoctonia) and deplete phosphorus.",
    },
}

SPECIFIC_ROTATION_RULES = {
    ("Maize", "Soybean"): {
        "boost": 20,
        "reason": "Soybean fixes nitrogen depleted by maize; broadleaf interrupts maize stem borer and fall armyworm cycles.",
        "benefits": [
            "Biological nitrogen fixation restores soil N after maize heavy feeding",
            "Breaks maize stem borer and fall armyworm insect cycles",
            "Broadleaf taproot explores different soil strata than fibrous maize roots"
        ],
        "risks": [
            "Ensure well-drained seedbed; soybean is sensitive to waterlogging",
            "Check for residual pre-emergent atrazine carryover if applied on maize"
        ]
    },
    ("Maize", "Gram"): {
        "boost": 18,
        "reason": "Gram (chickpea) is an ideal Rabi legume after Kharif maize; restores soil nitrogen with minimal irrigation.",
        "benefits": [
            "Restores soil nitrogen depleted by heavy-feeding Kharif maize",
            "Utilizes residual post-monsoon subsoil moisture with minimal supplementary irrigation",
            "Breaks cereal pest and fungal disease complexes"
        ],
        "risks": [
            "Susceptible to collar rot and wilt in waterlogged soil patches",
            "Ensure field is cleared of maize stubble to prevent Rhizoctonia fungal spread"
        ]
    },
    ("Maize", "Wheat"): {
        "boost": -5,
        "reason": "Cereal-after-cereal sequence. Both draw heavily on nitrogen and potassium; requires careful nutrient management.",
        "benefits": [
            "High grain yield potential under assured winter irrigation",
            "Familiar agronomic practices and farm equipment compatibility"
        ],
        "risks": [
            "Both crops heavily deplete soil nitrogen and potassium reserves",
            "Continuous cereal canopy promotes cereal rusts, blights, and root rot",
            "Requires supplementary organic manure (FYM) to prevent soil exhaustion"
        ]
    },
    ("Maize", "Sunflower"): {
        "boost": 12,
        "reason": "Sunflower has deep taproots capable of scavenging moisture and nutrients leached below the maize root zone.",
        "benefits": [
            "Deep taproots scavenge moisture and potassium leached below shallow maize roots",
            "Breaks cereal monoculture and reduces soil-borne pathogen pressure",
            "Good drought resilience under limited winter irrigation"
        ],
        "risks": [
            "Sunflower removes substantial potassium and boron; requires balanced basal fertilizer",
            "Bird damage risk at maturity requires vigilance"
        ]
    },
    ("Maize", "Jowar"): {
        "boost": -2,
        "reason": "Consecutive cereals; low-to-moderate rotation affinity, but Jowar is drought-hardy for Rabi.",
        "benefits": [
            "High drought resilience with low supplementary water demand",
            "Valuable fodder and grain yield in medium black soils"
        ],
        "risks": [
            "Both are grass cereals; continuous sequence draws heavily on available nitrogen",
            "Higher risk of stem borer persistence across seasons"
        ]
    },
    ("Cotton", "Soybean"): {
        "boost": 22,
        "reason": "Legume restores soil nitrogen after exhaustive cotton; breaks cotton bollworm pest cycles.",
        "benefits": [
            "Replenishes soil nitrogen and organic matter after deep cotton extraction",
            "Completely disrupts cotton bollworm and whitefly life cycles",
            "Improves surface soil tilth and microbial activity"
        ],
        "risks": [
            "Deep tillage required to uproot woody cotton roots before legume sowing"
        ]
    },
    ("Cotton", "Wheat"): {
        "boost": 10,
        "reason": "Cereal after cash crop; utilizes residual soil fertility but requires balanced NPK.",
        "benefits": [
            "Good yield under assured winter irrigation",
            "Breaks broadleaf pest complexes"
        ],
        "risks": [
            "Requires immediate post-harvest land preparation",
            "Both crops require adequate nitrogen inputs"
        ]
    },
    ("Soybean", "Wheat"): {
        "boost": 18,
        "reason": "Classic high-yield rotation; wheat uses nitrogen fixed by soybean.",
        "benefits": [
            "Wheat directly feeds on organic nitrogen left in soil by soybean nodulation",
            "Soybean stubble breaks down rapidly, releasing early nutrients for wheat seedlings",
            "Excellent weed-suppression sequence"
        ],
        "risks": [
            "Wheat still requires balanced phosphorus and potash starters"
        ]
    },
    ("Soybean", "Gram"): {
        "boost": -8,
        "reason": "Consecutive legumes; increases risk of root rot and sclerotinia stem rot.",
        "benefits": [
            "High atmospheric nitrogen fixation"
        ],
        "risks": [
            "Soil-borne fungal complexes (wilt, root rot) multiply rapidly in successive legumes",
            "Continuous draw on soil phosphorus and sulphur reserves"
        ]
    },
    ("Sugarcane", "Soybean"): {
        "boost": 25,
        "reason": "Crucial soil recovery after exhaustive sugarcane; enriches exhausted soil with nitrogen and organic matter.",
        "benefits": [
            "Vital restorative legume phase following multi-year sugarcane exhaustion",
            "Improves biological health and restores compacted soil porosity",
            "Short duration allows flexible next cycle scheduling"
        ],
        "risks": [
            "Extensive stubble clearing and deep chisel ploughing required after ratoon"
        ]
    },
    ("Rice", "Gram"): {
        "boost": 18,
        "reason": "Gram utilizes residual moisture in rice fallows; restores soil nitrogen and improves puddled soil tilth.",
        "benefits": [
            "Utilizes residual post-monsoon soil moisture in rice fallows (relay or zero-till)",
            "Restores soil nitrogen and loosens puddled soil structure"
        ],
        "risks": [
            "Avoid standing water; gram roots rot quickly in poor-drainage rice plots"
        ]
    },
}

# Image slugs for frontend display
CROP_IMAGE_SLUGS = {
    "Gram": "/images/crops/gram.jpg",
    "Wheat": "/images/crops/wheat.jpg",
    "Jowar": "/images/crops/jowar.jpg",
    "Maize": "/images/crops/maize.jpg",
    "Sunflower": "/images/crops/sunflower.jpg",
    "Soybean": "/images/crops/soyabean.jpg",
    "Soyabean": "/images/crops/soyabean.jpg",
    "Cotton": "/images/crops/cotton.jpg",
    "Cotton(lint)": "/images/crops/cotton.jpg",
    "Rice": "/images/crops/rice.jpg",
    "Tur": "/images/crops/tur.jpg",
    "Arhar/Tur": "/images/crops/tur.jpg",
    "Groundnut": "/images/crops/groundnut.jpg",
    "Moong": "/images/crops/moong.jpg",
    "Moong(Green Gram)": "/images/crops/moong.jpg",
    "Urad": "/images/crops/urad.jpg",
    "Safflower": "/images/crops/safflower.jpg",
    "Linseed": "/images/crops/linseed.jpg",
    "Rapeseed &Mustard": "/images/crops/rapeseed_mustard.jpg",
    "Mustard": "/images/crops/rapeseed_mustard.jpg",
    "Onion": "/images/crops/onion.jpg",
    "Sugarcane": "/images/crops/sugarcane.jpg",
    "Bajra": "/images/crops/bajra.jpg",
}

PRE_SOWING_CHECKLIST = [
    {
        "item": "Soil test",
        "priority": "High",
        "description": "Get a certified soil test for N, P, K, pH, and organic carbon before sowing. Estimates shown are regional models, not field measurements.",
        "timing": "4–6 weeks before sowing"
    },
    {
        "item": "Field preparation & tillage",
        "priority": "High",
        "description": "Deep ploughing and disc harrowing to break soil compaction layers left by the previous crop's root system.",
        "timing": "2–4 weeks before sowing"
    },
    {
        "item": "Residue management",
        "priority": "Medium",
        "description": "Incorporate previous crop residue or compost it. Stubble incorporation improves soil organic carbon; burning is strongly discouraged.",
        "timing": "After harvest, before seedbed preparation"
    },
    {
        "item": "Verify irrigation & moisture availability",
        "priority": "High",
        "description": "Confirm water availability matches the next crop's seasonal water requirement before committing to sowing.",
        "timing": "Before sowing decision"
    },
    {
        "item": "Certified seed selection",
        "priority": "Medium",
        "description": "Use certified seed of a locally recommended variety. Conduct seed treatment (e.g. Rhizobium/Trichoderma) prior to sowing.",
        "timing": "1–2 weeks before sowing"
    },
]

# Normalization mapping
CROP_NAME_NORMALISATION = {
    "arhar/tur": "Tur",
    "arhar": "Tur",
    "pigeon pea": "Tur",
    "moong(green gram)": "Moong",
    "green gram": "Moong",
    "black gram": "Urad",
    "cotton(lint)": "Cotton",
    "soyabean": "Soybean",
    "groundnut": "Groundnut",
    "chickpea": "Gram",
}

def normalise_crop_name(name: str) -> str:
    if not name:
        return ""
    key = name.strip().lower()
    return CROP_NAME_NORMALISATION.get(key, name.strip())

def get_crop_family(crop_name: str) -> Optional[str]:
    norm = normalise_crop_name(crop_name)
    return CROP_FAMILIES.get(norm) or CROP_FAMILIES.get(crop_name.strip())

def get_nutrient_demand(crop_name: str) -> Optional[Dict[str, Any]]:
    norm = normalise_crop_name(crop_name)
    return CROP_NUTRIENT_DEMAND.get(norm) or CROP_NUTRIENT_DEMAND.get(crop_name.strip())


# ============================================================================
# ROTATION SCORING ENGINE
# ============================================================================

def compute_rotation_score(
    prev_crop: str,
    next_crop: str,
    prev_family: Optional[str],
    next_family: Optional[str]
) -> Dict[str, Any]:
    norm_prev = normalise_crop_name(prev_crop)
    norm_next = normalise_crop_name(next_crop)

    # 1. Check specific pair rule
    specific_key = (norm_prev, norm_next)
    if specific_key in SPECIFIC_ROTATION_RULES:
        rule = SPECIFIC_ROTATION_RULES[specific_key]
        return {
            "rotation_boost": rule["boost"],
            "rotation_reason": rule["reason"],
            "rotation_rule_type": "specific",
            "benefits": rule.get("benefits", []),
            "risks": rule.get("risks", [])
        }

    # 2. Family-level rule
    if prev_family and next_family:
        family_key = (prev_family, next_family)
        if family_key in ROTATION_BENEFIT:
            rule = ROTATION_BENEFIT[family_key]
            default_benefits, default_risks = _get_default_family_benefits_risks(prev_family, next_family)
            return {
                "rotation_boost": rule["score_boost"],
                "rotation_reason": rule["reason"],
                "rotation_rule_type": "family",
                "benefits": default_benefits,
                "risks": default_risks
            }

    # 3. Default fallback
    return {
        "rotation_boost": 0,
        "rotation_reason": "No specific rotation incompatibility found. General agronomic crop guidelines apply.",
        "rotation_rule_type": "none",
        "benefits": ["Compatible seasonal growing sequence"],
        "risks": ["Perform a soil test before applying fertilizer"]
    }


def _get_default_family_benefits_risks(prev_family: str, next_family: str) -> Tuple[List[str], List[str]]:
    if prev_family == "Cereal" and next_family == "Legume":
        return (
            [
                "Biological nitrogen fixation restores soil N after cereal depletion",
                "Breaks cereal-specific insect and soil pathogen cycles",
                "Taproot explores deeper subsoil layers than cereal fibrous roots"
            ],
            [
                "Legumes require well-drained seedbed to avoid root rot",
                "Check for herbicide carryover from previous cereal crop"
            ]
        )
    elif prev_family == "Legume" and next_family == "Cereal":
        return (
            [
                "Cereal utilizes residual biological nitrogen left by legume root nodules",
                "Improved soil tilth and microbial activity boost seedling establishment"
            ],
            [
                "Soil test still required; do not eliminate starter P and K fertilization"
            ]
        )
    elif prev_family == "Cash Crop" and next_family == "Legume":
        return (
            [
                "Vital soil restoration phase after heavy commercial cash crop extraction",
                "Breaks specialist bollworm and sucking pest continuities"
            ],
            [
                "Clear deep woody root residues before seedbed preparation"
            ]
        )
    elif prev_family == "Cereal" and next_family == "Cereal":
        return (
            [
                "Familiar management practices and existing equipment compatibility"
            ],
            [
                "Cumulative depletion of nitrogen and potassium from the same root zone",
                "Increased risk of cereal-specific stem borer and rust disease carryover"
            ]
        )
    elif prev_family == "Legume" and next_family == "Legume":
        return (
            [
                "High atmospheric nitrogen fixation"
            ],
            [
                "Successive legumes multiply soil-borne wilt and root-rot complexes",
                "Continual draw on soil phosphorus and sulphur reserves"
            ]
        )
    return (
        ["Compatible seasonal sequence with standard agronomic management"],
        ["Monitor moisture and soil fertility before sowing"]
    )


# ============================================================================
# NUTRIENT RECOVERY ASSESSMENT
# ============================================================================

def assess_nutrient_recovery(
    prev_crop: str,
    next_crop: str,
    district: str,
    actual_yield_kg: Optional[float] = None,
    area_ha: Optional[float] = None,
    is_provisional: bool = False,
) -> Dict[str, Any]:
    soil_profile = get_soil_profile_by_color(district)
    prev_demand = get_nutrient_demand(prev_crop)
    next_demand = get_nutrient_demand(next_crop)
    prev_family = get_crop_family(prev_crop)

    concerns = []
    notes = []
    positive_factors = []

    if prev_demand:
        if prev_demand["N"] == "High":
            concerns.append({
                "nutrient": "Nitrogen (N)",
                "concern_level": "Estimated Depletion Likely",
                "basis": "estimate",
                "detail": (
                    f"{prev_crop} is a high nitrogen consumer. Substantial N depletion is typical after "
                    "a full crop cycle. Actual depletion depends on harvested yield, soil organic matter, "
                    "and fertilizer applied during the season."
                )
            })
        elif prev_demand["N"] == "Low" and prev_family == "Legume":
            positive_factors.append(
                f"{prev_crop} is an atmospheric nitrogen-fixing legume. Under healthy nodulation, it leaves "
                "beneficial residual nitrogen in the root zone for the subsequent crop."
            )

        if prev_demand["P"] == "High":
            concerns.append({
                "nutrient": "Phosphorus (P)",
                "concern_level": "Estimated Depletion Possible",
                "basis": "estimate",
                "detail": (
                    f"{prev_crop} has high phosphorus demand. P is less mobile in soil than N; "
                    "regular replenishment maintains root establishment capacity."
                )
            })

        if prev_demand["K"] == "High":
            concerns.append({
                "nutrient": "Potassium (K)",
                "concern_level": "Estimated Depletion Likely",
                "basis": "estimate",
                "detail": (
                    f"{prev_crop} extracts significant potassium for stalk strength and grain fill. "
                    "Potassium depletion is especially pronounced in light to medium soils."
                )
            })

        notes.append(prev_demand.get("notes", ""))

    if is_provisional:
        notes.append(
            f"Provisional Advisory: Current crop ({prev_crop}) is not yet marked as harvested. "
            "Depletion is estimated from standard crop removal rates for Maharashtra. "
            "Final nutrient recovery will adjust once actual harvest date and yield are recorded."
        )

    if actual_yield_kg and area_ha and area_ha > 0:
        yield_per_ha = actual_yield_kg / area_ha
        notes.append(
            f"Recorded harvest yield was {round(yield_per_ha, 1)} kg/ha. "
            "Nutrient removal scales with harvested biomass; a lab soil test will determine exact remaining fertility."
        )

    soil_context = None
    if soil_profile:
        soil_context = {
            "source": "Regional soil colour profile (district-level median estimate — NOT a laboratory soil test)",
            "soil_color": soil_profile.get("Soil_color"),
            "estimated_N": soil_profile.get("Nitrogen"),
            "estimated_P": soil_profile.get("Phosphorus"),
            "estimated_K": soil_profile.get("Potassium"),
            "estimated_pH": soil_profile.get("pH"),
            "disclaimer": (
                "These values represent median regional datasets grouped by soil colour. "
                "They do NOT measure actual nutrient levels in this farmer's specific field."
            )
        }

    next_crop_needs = None
    if next_demand:
        next_crop_needs = {
            "crop": next_crop,
            "N_requirement": next_demand["N"],
            "P_requirement": next_demand["P"],
            "K_requirement": next_demand["K"],
            "agronomic_notes": next_demand.get("notes", ""),
            "disclaimer": (
                "These are agronomic demand classifications. Actual fertilizer application "
                "must be based on a certified laboratory soil test."
            )
        }

    needs_testing = [
        "Soil Available N-P-K levels (laboratory soil test)",
        "Soil pH & Electrical Conductivity (EC)",
        "Soil Organic Carbon (SOC — indicator of soil biological health)"
    ]

    return {
        "previous_crop": prev_crop,
        "previous_crop_family": prev_family,
        "next_crop": next_crop,
        "is_provisional": is_provisional,
        "estimated_soil_after_harvest": soil_context,
        "measured_deficiencies": [],  # Separated from estimated depletion: no lab test uploaded
        "measured_deficiencies_notice": "No laboratory soil test uploaded for this plot. Field-level deficiencies cannot be verified without chemical testing.",
        "estimated_nutrient_concerns": concerns,
        "positive_soil_factors": positive_factors,
        "agronomic_notes": [n for n in notes if n],
        "next_crop_nutrient_needs": next_crop_needs,
        "soil_testing_recommended": True,
        "what_to_test_before_sowing": needs_testing,
        "important_disclaimer": (
            "All nutrient depletion estimates are agronomic generalizations based on crop family and demand category. "
            "They are NOT calculated from this farmer's actual soil measurements or harvested biomass. "
            "Do not use these estimates as a fertilizer prescription. "
            "Always obtain a certified soil test before deciding on fertilizer type and quantity."
        )
    }


# ============================================================================
# MAIN RECOMMENDATION BUILDER
# ============================================================================

def build_next_crop_recommendations(
    farmer_id: int,
    prev_journey: CropJourney,
    farmer: Farmer,
    next_season: Optional[str] = None,
    current_weather: Optional[Dict[str, Any]] = None,
    top_n: int = 3
) -> Dict[str, Any]:
    prev_crop = normalise_crop_name(prev_journey.crop_name or "")
    prev_family = get_crop_family(prev_crop)

    # Clean and resolve district
    raw_district = prev_journey.district or farmer.district or farmer.location or ""
    clean_dist = clean_district_name(raw_district)
    district_display = clean_dist.title() if clean_dist else (raw_district or "Maharashtra")

    area = prev_journey.area or farmer.area or 1.0
    actual_yield = prev_journey.actual_yield_kg

    # Determine harvest status
    is_harvest_confirmed = bool(
        prev_journey.actual_harvest_date or
        (prev_journey.actual_yield_kg and prev_journey.actual_yield_kg > 0) or
        (prev_journey.status and prev_journey.status.lower() in ["completed", "harvested"])
    )
    is_provisional = not is_harvest_confirmed

    # Target season inference
    today = date.today()
    if next_season:
        target_season = next_season.strip().title()
    else:
        prev_s = (prev_journey.season or "").strip().lower()
        if prev_s == "kharif":
            target_season = "Rabi"
        elif prev_s == "rabi":
            target_season = "Summer"
        elif prev_s == "summer":
            target_season = "Kharif"
        else:
            month = today.month
            if 6 <= month <= 9:
                target_season = "Kharif"
            elif month in [10, 11, 12, 1, 2]:
                target_season = "Rabi"
            else:
                target_season = "Summer"

    # Query candidates via 3-Tier engine
    base_recs = final_crop_recommendation(
        district=clean_dist or "Pune",
        season=target_season,
        top_n=20,
        month=today.month,
        allow_regional_fallback=True
    )

    missing_data = []
    confidence_factors = []
    confidence_penalties = []

    if not clean_dist:
        missing_data.append("Specific district name — regional state-level averages used.")
        confidence_penalties.append("District not specified; using Maharashtra regional data.")

    if is_provisional:
        missing_data.append("Harvest confirmation & actual yield — current crop is still in field.")
        confidence_penalties.append("Provisional: Previous crop not yet harvested; nutrient removal is an estimate.")
    elif not actual_yield:
        missing_data.append("Harvest yield figure — yield would refine nutrient extraction calculations.")

    if not prev_family:
        missing_data.append(f"Crop family classification for '{prev_crop}'.")
        confidence_penalties.append("Crop family unknown; rotation scoring uses general rules.")

    confidence_factors.append(f"Previous crop '{prev_crop}' identified from farm records.")
    confidence_factors.append(f"Target season '{target_season}' aligned with regional agricultural calendar.")

    candidate_rows = []
    evidence_source_overall = "district_history"
    evidence_source_label = f"Local {district_display} historical survey records"

    if hasattr(base_recs, "iterrows"):
        evidence_source_overall = base_recs.attrs.get("evidence_source", "district_history")
        evidence_source_label = base_recs.attrs.get("evidence_label", f"Historical survey records ({target_season})")

        for _, row in base_recs.iterrows():
            clean_soil = _safe_float(row.get("Soil_Score"))
            clean_hist = _safe_float(row.get("Historical_Score"), 0.0)
            clean_final = _safe_float(row.get("Final_Score"), clean_hist)
            candidate_rows.append({
                "Crop": row["Crop"],
                "Historical_Score": clean_hist,
                "Soil_Score": clean_soil,
                "Final_Score": clean_final,
                "Evidence_Source": row.get("Evidence_Source", evidence_source_overall),
                "Evidence_Label": row.get("Evidence_Label", evidence_source_label),
            })
    else:
        # Tier 3: Agronomic-rule-based fallback when dataset returned no rows for season
        cal_info = REGIONAL_AGRICULTURAL_CALENDAR.get(target_season, {})
        dominant = cal_info.get("dominant_crops", ["Wheat", "Gram", "Jowar", "Onion"])
        evidence_source_overall = "agronomic_rules"
        evidence_source_label = "Agronomic rotation principles & Maharashtra regional crop calendar"
        confidence_penalties.append("Historical survey records unavailable for this season; evaluated using agronomic rules.")

        for c in dominant:
            soil_score = _safe_float(get_soil_score(clean_dist or "Pune", c))
            base_score = 50.0 + ((soil_score * 0.3) if soil_score is not None else 15.0)
            candidate_rows.append({
                "Crop": c,
                "Historical_Score": 50.0,
                "Soil_Score": soil_score,
                "Final_Score": round(base_score, 2),
                "Evidence_Source": "agronomic_rules",
                "Evidence_Label": evidence_source_label,
            })

    if not candidate_rows:
        return {
            "status": "limited",
            "is_provisional": is_provisional,
            "farmer_id": farmer_id,
            "previous_cycle": _format_previous_cycle(prev_journey),
            "target_season": target_season,
            "district": district_display,
            "recommendations": [],
            "alternatives": [],
            "message": f"No suitable crop candidates identified for {district_display} in season '{target_season}'.",
            "missing_data": missing_data + ["No matching regional crops found for this target season."],
            "confidence": "Low — insufficient evidence for recommendations.",
            "pre_sowing_checklist": PRE_SOWING_CHECKLIST,
            "score_disclaimer": SCORE_DISCLAIMER,
        }

    # Re-rank candidates with rotation scoring
    scored_candidates = []
    cal_info = REGIONAL_AGRICULTURAL_CALENDAR.get(target_season, {})
    sowing_window = cal_info.get("sowing_window", "Refer to local agricultural calendar")

    for row in candidate_rows:
        next_crop = normalise_crop_name(row["Crop"])
        next_family = get_crop_family(next_crop)
        base_score = _safe_float(row.get("Final_Score"), 0.0)

        rotation = compute_rotation_score(prev_crop, next_crop, prev_family, next_family)
        rotation_boost = rotation["rotation_boost"]
        final_score = min(100.0, max(0.0, base_score + rotation_boost))

        nutrient_assessment = assess_nutrient_recovery(
            prev_crop=prev_crop,
            next_crop=next_crop,
            district=clean_dist or "Pune",
            actual_yield_kg=_safe_float(actual_yield),
            area_ha=_safe_float(area),
            is_provisional=is_provisional,
        )

        # Image slug
        crop_image = CROP_IMAGE_SLUGS.get(next_crop, "/images/crops/default_crop.jpg")
        soil_sc = _safe_float(row.get("Soil_Score"))

        # Specific missing factors for this candidate
        crop_missing_factors = []
        if is_provisional:
            crop_missing_factors.append("Actual harvested yield of previous crop not yet recorded")
        if soil_sc is None:
            crop_missing_factors.append("Field-specific laboratory soil nutrient test not on file")
        crop_missing_factors.append("Local irrigation source availability not confirmed")

        # Confidence level
        if row.get("Evidence_Source") == "district_history" and is_harvest_confirmed:
            cand_confidence = "High"
        elif row.get("Evidence_Source") in ["district_history", "regional_history"]:
            cand_confidence = "Medium"
        else:
            cand_confidence = "Moderate"

        scored_candidates.append({
            "rank": 0,
            "crop": next_crop,
            "crop_image": crop_image,
            "crop_family": next_family or "Unknown",
            "target_season": target_season,
            "sowing_window": sowing_window,
            "base_suitability_score": round(base_score, 1),
            "rotation_adjustment": rotation_boost,
            "final_score": round(final_score, 1),
            "historical_score": round(_safe_float(row.get("Historical_Score"), 0.0), 1),
            "soil_score": round(soil_sc, 1) if soil_sc is not None else None,
            "rotation_reason": rotation["rotation_reason"],
            "rotation_rule_type": rotation["rotation_rule_type"],
            "rotation_benefits": rotation.get("benefits", []),
            "rotation_risks": rotation.get("risks", []),
            "soil_suitability": f"Soil compatibility: {round(soil_sc, 1)}/100" if soil_sc is not None else "Regional soil compatibility benchmark",
            "weather_suitability": f"Optimal for {target_season} agro-climatic conditions (Sowing: {sowing_window})",
            "evidence_source": row.get("Evidence_Source", evidence_source_overall),
            "evidence_source_label": row.get("Evidence_Label", evidence_source_label),
            "confidence_level": cand_confidence,
            "missing_factors": crop_missing_factors,
            "nutrient_assessment": nutrient_assessment,
            "score_components": {
                "base_regional_suitability": round(base_score, 1),
                "rotation_bonus_penalty": rotation_boost,
                "explanation": (
                    f"Base score ({round(base_score,1)}) from {row.get('Evidence_Label', evidence_source_label)}. "
                    f"Rotation adjustment ({'+' if rotation_boost >= 0 else ''}{rotation_boost}) "
                    f"derived from {rotation['rotation_rule_type']}-level rotation principles."
                )
            }
        })

    # Sort descending by final_score
    scored_candidates.sort(key=lambda x: x["final_score"], reverse=True)

    # Assign ranks
    for i, c in enumerate(scored_candidates):
        c["rank"] = i + 1

    recommendations = scored_candidates[:top_n]
    alternatives = scored_candidates[top_n:top_n + 3]

    if confidence_penalties:
        overall_confidence = f"Medium — {'; '.join(confidence_penalties)}"
    else:
        overall_confidence = "High — based on verified local survey data and crop rotation compatibility."

    provisional_notice = (
        f"Provisional Advisory (Pre-Harvest Planning): Your current crop ({prev_crop}) is not yet marked "
        f"as harvested. Recommendations are provided for advance planning of {target_season}. "
        f"The soil nutrient recovery assessment is estimated from standard crop removal rates and may adjust "
        f"once actual harvest date and yield are recorded."
    ) if is_provisional else None

    return {
        "status": "provisional" if is_provisional else "success",
        "is_provisional": is_provisional,
        "provisional_notice": provisional_notice,
        "farmer_id": farmer_id,
        "previous_cycle": _format_previous_cycle(prev_journey),
        "target_season": target_season,
        "district": district_display,
        "evidence_source_summary": evidence_source_label,
        "recommendations": recommendations,
        "alternatives": alternatives,
        "pre_sowing_checklist": PRE_SOWING_CHECKLIST,
        "missing_data": missing_data,
        "confidence": overall_confidence,
        "confidence_factors": confidence_factors,
        "confidence_penalties": confidence_penalties,
        "score_disclaimer": SCORE_DISCLAIMER,
        "important_note": (
            "Rotation scores are relative suitability rankings combining historical production data, "
            "soil compatibility, and agronomic rotation principles. "
            "They are NOT probabilities of harvest success and have NOT been validated by an agronomist "
            "for this specific farm. Consult your local Agriculture Extension Officer before sowing."
        ),
        "soil_test_reminder": (
            "A certified soil test (N, P, K, pH, organic carbon) is strongly recommended "
            "before deciding fertilizer type or quantity for the next crop."
        )
    }


def _format_previous_cycle(journey: CropJourney) -> Dict[str, Any]:
    norm_crop = normalise_crop_name(journey.crop_name or "")
    is_confirmed = bool(
        journey.actual_harvest_date or
        (journey.actual_yield_kg and journey.actual_yield_kg > 0) or
        (journey.status and journey.status.lower() in ["completed", "harvested"])
    )

    return {
        "journey_id": journey.id,
        "crop_name": journey.crop_name,
        "plot_name": journey.plot_name,
        "season": journey.season,
        "district": journey.district,
        "area_ha": journey.area,
        "sowing_date": journey.sowing_date.isoformat() if journey.sowing_date else None,
        "estimated_harvest_date": journey.estimated_harvest_date.isoformat() if journey.estimated_harvest_date else None,
        "actual_harvest_date": journey.actual_harvest_date.isoformat() if journey.actual_harvest_date else None,
        "actual_yield_kg": journey.actual_yield_kg,
        "status": journey.status,
        "notes": journey.notes,
        "crop_family": get_crop_family(norm_crop) or "Unknown",
        "nutrient_demand": get_nutrient_demand(norm_crop),
        "is_harvest_confirmed": is_confirmed,
    }


# ============================================================================
# API ENDPOINTS
# ============================================================================

@router.get("/{farmer_id}")
def get_rotation_advice_from_latest(
    farmer_id: int,
    next_season: Optional[str] = Query(None, description="Target season for next crop (Kharif/Rabi/Summer)"),
    top_n: int = Query(3, ge=1, le=8, description="Number of recommendations to return")
):
    """
    Returns next crop recommendations based on the farmer's most recently recorded crop cycle.
    Validates farmer ownership.
    """
    db = SessionLocal()
    try:
        farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
        if not farmer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Farmer with ID {farmer_id} not found."
            )

        latest_journey = (
            db.query(CropJourney)
            .filter(CropJourney.farmer_id == farmer_id)
            .order_by(CropJourney.id.desc())
            .first()
        )

        if not latest_journey:
            return {
                "status": "no_history",
                "is_provisional": False,
                "farmer_id": farmer_id,
                "message": (
                    "No previous crop cycles found for this farmer. "
                    "Start your first crop journey to record your farm history."
                ),
                "recommendations": [],
                "alternatives": [],
                "pre_sowing_checklist": PRE_SOWING_CHECKLIST,
                "missing_data": ["Previous crop history — no crop cycles recorded yet."],
                "confidence": "Low — no crop history available.",
            }

        result = build_next_crop_recommendations(
            farmer_id=farmer_id,
            prev_journey=latest_journey,
            farmer=farmer,
            next_season=next_season,
            top_n=top_n
        )
        return result

    finally:
        db.close()


@router.get("/{farmer_id}/journey/{journey_id}")
def get_rotation_advice_from_journey(
    farmer_id: int,
    journey_id: int,
    next_season: Optional[str] = Query(None, description="Target season for next crop"),
    top_n: int = Query(3, ge=1, le=8)
):
    """
    Returns next crop recommendations based on a specific crop cycle.
    Validates that the cycle belongs to this farmer.
    """
    db = SessionLocal()
    try:
        farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
        if not farmer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Farmer with ID {farmer_id} not found."
            )

        journey = db.query(CropJourney).filter(
            CropJourney.id == journey_id,
            CropJourney.farmer_id == farmer_id
        ).first()

        if not journey:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Crop cycle {journey_id} not found or does not belong to farmer {farmer_id}."
            )

        result = build_next_crop_recommendations(
            farmer_id=farmer_id,
            prev_journey=journey,
            farmer=farmer,
            next_season=next_season,
            top_n=top_n
        )
        return result

    finally:
        db.close()
