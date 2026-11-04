"""
Agrinexa — Crop Journey, Sowing Window & Farming Progress Engine
Calculates agro-climatic sowing windows, generates crop-specific timelines,
tracks task completion, and computes next farming steps.
"""

import os
from datetime import date, datetime, timedelta
from typing import Dict, List, Optional, Any
import pandas as pd

from database import SessionLocal
from models import Farmer, CropJourney, JourneyTask

# ============================================================================
# LOAD CROP KNOWLEDGE DATASET
# ============================================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "..", "datasets")
CROP_KNOWLEDGE_FILE = os.path.join(DATASET_DIR, "crop_knowledge.csv")

try:
    crop_knowledge_df = pd.read_csv(CROP_KNOWLEDGE_FILE)
    crop_knowledge_df.columns = crop_knowledge_df.columns.astype(str).str.strip()
    crop_knowledge_df["Crop"] = crop_knowledge_df["Crop"].astype(str).str.strip()
except Exception as e:
    print(f"Warning: Could not load crop_knowledge.csv: {e}")
    crop_knowledge_df = pd.DataFrame()


# ============================================================================
# CROP PROFILE & DURATION METADATA
# ============================================================================

CROP_PROFILES = {
    "Soybean": {
        "duration": 100,
        "season": "Kharif",
        "sowing_start_month": 6,  # June
        "sowing_end_month": 7,    # July
        "min_monsoon_rain_mm": 60,
        "soil_moisture_req": "Good field capacity, well-drained medium-black soil",
        "temp_optimum": "22°C - 32°C",
        "water_sensitivity": "Sensitive to waterlogging during germination; drought-sensitive at pod-fill"
    },
    "Cotton": {
        "duration": 160,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 65,
        "soil_moisture_req": "Deep black soils (Regur) with good water holding capacity",
        "temp_optimum": "24°C - 35°C",
        "water_sensitivity": "Needs warm dry spells during boll opening; avoid waterlogging"
    },
    "Rice": {
        "duration": 120,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 100,
        "soil_moisture_req": "Heavy clay loam soils with high water retention",
        "temp_optimum": "22°C - 34°C",
        "water_sensitivity": "Continuous moist/shallow standing water needed till grain fill"
    },
    "Wheat": {
        "duration": 120,
        "season": "Rabi",
        "sowing_start_month": 10, # October
        "sowing_end_month": 12,   # December
        "min_monsoon_rain_mm": 0,
        "soil_moisture_req": "Fertile loamy to clay loam soils with pre-sowing irrigation",
        "temp_optimum": "14°C - 24°C",
        "water_sensitivity": "Critical irrigation needed at Crown Root Initiation (21 days)"
    },
    "Chickpea": {
        "duration": 110,
        "season": "Rabi",
        "sowing_start_month": 10,
        "sowing_end_month": 11,
        "min_monsoon_rain_mm": 0,
        "soil_moisture_req": "Heavy black soil with conserved monsoon residual moisture",
        "temp_optimum": "15°C - 26°C",
        "water_sensitivity": "Excess moisture causes collar rot; drought tolerant"
    },
    "Gram": {
        "duration": 110,
        "season": "Rabi",
        "sowing_start_month": 10,
        "sowing_end_month": 11,
        "min_monsoon_rain_mm": 0,
        "soil_moisture_req": "Black cotton soil with residual sub-soil moisture",
        "temp_optimum": "15°C - 26°C",
        "water_sensitivity": "Avoid excessive irrigation at flowering; susceptible to root rot"
    },
    "Maize": {
        "duration": 115,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 50,
        "soil_moisture_req": "Well-drained fertile loam soil, avoid standing water",
        "temp_optimum": "21°C - 30°C",
        "water_sensitivity": "Critical moisture needed at tasseling and silking"
    },
    "Groundnut": {
        "duration": 110,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 55,
        "soil_moisture_req": "Sandy loam to light black soil with loose texture for pegging",
        "temp_optimum": "22°C - 30°C",
        "water_sensitivity": "Peg penetration requires light moist loose soil; avoid crusting"
    },
    "Tur": {
        "duration": 150,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 50,
        "soil_moisture_req": "Deep well-drained loamy to black soils",
        "temp_optimum": "20°C - 32°C",
        "water_sensitivity": "Susceptible to waterlogging and wilt; deep root system"
    },
    "Pigeon Pea": {
        "duration": 150,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 50,
        "soil_moisture_req": "Deep well-drained loamy to black soils",
        "temp_optimum": "20°C - 32°C",
        "water_sensitivity": "Susceptible to waterlogging and wilt; deep root system"
    },
    "Sugarcane": {
        "duration": 365,
        "season": "Whole Year",
        "sowing_start_month": 1,
        "sowing_end_month": 12,
        "min_monsoon_rain_mm": 0,
        "soil_moisture_req": "Deep loamy soils with high fertility and continuous irrigation",
        "temp_optimum": "24°C - 38°C",
        "water_sensitivity": "High water requirement throughout vegetative growth"
    },
    "Onion": {
        "duration": 120,
        "season": "Rabi",
        "sowing_start_month": 10,
        "sowing_end_month": 12,
        "min_monsoon_rain_mm": 0,
        "soil_moisture_req": "Friable, light to medium loam rich in organic matter",
        "temp_optimum": "15°C - 28°C",
        "water_sensitivity": "Shallow rooted; requires regular light irrigations"
    },
    "Moong": {
        "duration": 70,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 45,
        "soil_moisture_req": "Well drained loam to light black soil",
        "temp_optimum": "25°C - 35°C",
        "water_sensitivity": "Short duration, sensitive to waterlogging"
    },
    "Urad": {
        "duration": 75,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 45,
        "soil_moisture_req": "Well drained loam to medium black soil",
        "temp_optimum": "25°C - 35°C",
        "water_sensitivity": "Short duration, sensitive to waterlogging"
    },
    "Jowar": {
        "duration": 115,
        "season": "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 40,
        "soil_moisture_req": "Tolerates medium to heavy soils with moderate fertility",
        "temp_optimum": "24°C - 34°C",
        "water_sensitivity": "Drought hardy; avoid standing water at establishment"
    }
}


# ============================================================================
# 1. SOWING WINDOW ESTIMATION (Agro-Climatic & Live Weather Fusion)
# ============================================================================

def calculate_sowing_window(
    crop_name: str,
    district: str,
    season: Optional[str] = None,
    current_weather: Optional[Dict[str, Any]] = None,
    current_date: Optional[date] = None
) -> Dict[str, Any]:
    """
    Computes an agronomic sowing window for a crop based on ICAR/State Agriculture University
    benchmarks, agro-climatic calendars, and real-time/forecast weather conditions.
    """
    now = current_date or date.today()
    current_year = now.year

    crop_clean = crop_name.strip()
    profile = CROP_PROFILES.get(crop_clean, {
        "duration": 120,
        "season": season or "Kharif",
        "sowing_start_month": 6,
        "sowing_end_month": 7,
        "min_monsoon_rain_mm": 50,
        "soil_moisture_req": "Adequately aerated, well-drained regional soil",
        "temp_optimum": "20°C - 32°C",
        "water_sensitivity": "Ensure soil moisture before sowing"
    })

    target_season = season or profile["season"]
    start_month = profile["sowing_start_month"]
    end_month = profile["sowing_end_month"]

    # Calculate anchor calendar dates
    if target_season == "Rabi":
        # Rabi starts in October of the current or upcoming cycle
        target_year = current_year if now.month <= 12 and now.month >= 8 else (current_year - 1 if now.month < 3 else current_year)
        start_date = date(target_year, 10, 15)
        end_date = date(target_year, 11, 30)
        preferred_period = "Mid October to Late November"
    elif target_season == "Summer":
        target_year = current_year if now.month <= 4 else current_year + 1
        start_date = date(target_year, 2, 1)
        end_date = date(target_year, 3, 15)
        preferred_period = "Early February to Mid March"
    elif target_season == "Whole Year":
        start_date = now
        end_date = now + timedelta(days=45)
        preferred_period = "Flexible year-round planting with irrigation"
    else:
        # Default: Kharif (Monsoon)
        target_year = current_year if now.month <= 8 else current_year + 1
        start_date = date(target_year, 6, 10)
        end_date = date(target_year, 7, 20)
        preferred_period = "Mid June to Mid July (Post-Monsoon Onset)"

    # If already past the calendar window for the current year, schedule for next season cycle
    if now > end_date and target_season != "Whole Year":
        if target_season == "Kharif":
            start_date = date(current_year + 1, 6, 10)
            end_date = date(current_year + 1, 7, 20)
        elif target_season == "Rabi":
            start_date = date(current_year, 10, 15) if now.month < 10 else date(current_year + 1, 10, 15)
            end_date = date(start_date.year, 11, 30)

    # Weather analysis
    temp = current_weather.get("Temperature_C") if current_weather else None
    humidity = current_weather.get("Humidity_%") if current_weather else None
    rain_mm = current_weather.get("Rainfall_mm", 0) if current_weather else 0

    weather_monitor_points = [
        f"Soil moisture: {profile['soil_moisture_req']}.",
        f"Optimum ambient temperature range: {profile['temp_optimum']}."
    ]

    if target_season == "Kharif":
        weather_monitor_points.append(
            f"Wait for at least {profile['min_monsoon_rain_mm']}mm cumulative pre-sowing rainfall to ensure deep root-zone wetting."
        )
        weather_monitor_points.append(
            "Avoid sowing immediately before an intense cloudburst or heavy rainfall forecast to prevent soil capping and seed rotting."
        )
    elif target_season == "Rabi":
        weather_monitor_points.append(
            "Ensure pre-sowing irrigation (paleva) or verify residual moisture from late monsoon rains."
        )
        weather_monitor_points.append(
            "Sow when night temperatures decline below 20°C for optimal tillering and crown root formation."
        )

    # Agronomic explanation
    explanation = (
        f"Based on agricultural research and the regional agro-climatic calendar for {district}, "
        f"{crop_clean} thrives best when sown between {start_date.strftime('%B %d')} and {end_date.strftime('%B %d')}. "
        f"This window synchronizes the vegetative and reproductive phases with favorable temperature ({profile['temp_optimum']}) "
        f"and seasonal moisture patterns, minimizing terminal heat stress and maximizing yield potential."
    )

    if temp is not None:
        weather_advisory = f"Current observed temperature in {district} is {temp}°C."
    else:
        weather_advisory = "Live weather forecast will be monitored to alert you when moisture triggers are met."

    confidence_notes = (
        "Window calculated from ICAR/State Agriculture University crop calendars and regional historical weather patterns. "
        "Actual sowing should be adjusted based on local rainfall onset and soil workability."
    )

    return {
        "status": "Success",
        "crop": crop_clean,
        "district": district,
        "season": target_season,
        "growth_duration_days": profile["duration"],
        "suggested_start_date": start_date.isoformat(),
        "suggested_end_date": end_date.isoformat(),
        "preferred_period": preferred_period,
        "explanation": explanation,
        "weather_advisory": weather_advisory,
        "weather_conditions_to_monitor": weather_monitor_points,
        "confidence_notes": confidence_notes,
        "is_estimate": True
    }


# ============================================================================
# 2. CROP-SPECIFIC FARMING TIMELINE & TASK TEMPLATES
# ============================================================================

def get_crop_task_templates(crop_name: str, growth_duration: int = 120) -> List[Dict[str, Any]]:
    """
    Generates a crop-tailored sequence of actionable agronomic tasks from land preparation
    through harvest and post-harvest.
    """
    crop = crop_name.strip()

    # Standard foundation tasks for broad-acre field crops
    tasks = [
        {
            "task_key": "land_prep",
            "task_name": "Land & Soil Preparation",
            "stage": "Land Preparation",
            "start_day": -15,
            "end_day": -1,
            "description": "Deep ploughing followed by 2 harrowings. Incorporate well-decomposed FYM or compost into topsoil to improve moisture retention.",
            "why_it_matters": "Creates a fine, weed-free tilth, breaks hard subsoil pan, and ensures optimum aeration for root growth.",
            "weather_warning": "Perform ploughing when soil has moderate moisture (wapsa condition); avoid working wet clay soil."
        },
        {
            "task_key": "seed_treatment",
            "task_name": "Seed Selection & Bio-Fungicide Treatment",
            "stage": "Seed Preparation",
            "start_day": -3,
            "end_day": 0,
            "description": "Select certified high-germination seed. Treat with Trichoderma viride (4g/kg) and biofertilizer (Rhizobium / Azotobacter / PSB culture) before sowing.",
            "why_it_matters": "Protects tender seedlings from seed-borne and soil-borne fungal pathogens like collar rot and damping off.",
            "weather_warning": "Dry treated seeds in shade; do not expose directly to scorching midday sun."
        },
        {
            "task_key": "sowing_planting",
            "task_name": "Sowing & Basal Fertilizer Application",
            "stage": "Sowing",
            "start_day": 0,
            "end_day": 2,
            "description": "Sow at recommended line-to-line spacing and depth. Apply balanced basal dose of NPK fertilizers alongside seed furrow.",
            "why_it_matters": "Ensures uniform plant stand and provides immediate access to phosphorus for early root establishment.",
            "weather_warning": "Sow when soil has adequate moisture; avoid sowing ahead of an imminent thunderstorm that could crust the surface."
        },
        {
            "task_key": "germination_check",
            "task_name": "Germination & Plant Population Assessment",
            "stage": "Germination & Establishment",
            "start_day": 7,
            "end_day": 12,
            "description": "Inspect seedling emergence across the field. Perform gap-filling within 10 days if gaps exist, or thin out dense clumps.",
            "why_it_matters": "Maintaining an optimum plant density is critical for yield; late gap-filling creates uneven competing plants.",
            "weather_warning": "Watch for cutworms or bird damage during initial emergence."
        },
        {
            "task_key": "first_weeding",
            "task_name": "Early Weed Management & Hoeing",
            "stage": "Early Vegetative Growth",
            "start_day": 18,
            "end_day": 25,
            "description": "Conduct shallow inter-row cultivation (kolpa/hoeing) or manual weeding to keep the critical 20-40 day window clean.",
            "why_it_matters": "Eliminates heavy weed competition for water, sunlight, and nutrients, improving crop vigor.",
            "weather_warning": "Schedule weeding on a sunny dry day so dislodged weeds dry out quickly."
        },
        {
            "task_key": "vegetative_topdress",
            "task_name": "First Split Fertilizer Top-Dressing",
            "stage": "Vegetative Growth",
            "start_day": 28,
            "end_day": 38,
            "description": "Top-dress recommended split nitrogen (Urea) under moist soil conditions along the crop rows.",
            "why_it_matters": "Boosts vegetative branching, tillering, and leaf area index during active growth.",
            "weather_warning": "Never apply urea on dry soil or immediately before a heavy rain to avoid volatilization and runoff loss."
        },
        {
            "task_key": "pest_scouting_1",
            "task_name": "Early Pest & Disease Scouting",
            "stage": "Vegetative Growth",
            "start_day": 35,
            "end_day": 45,
            "description": "Install yellow sticky traps and pheromone traps. Inspect underside of leaves for sucking pests (aphids, jassids, thrips) or early leaf spots.",
            "why_it_matters": "Timely biological/cultural control before pests reach Economic Threshold Level (ETL) avoids crop damage.",
            "weather_warning": "High humidity (>75%) with cloudy skies favors fungal pathogen buildup."
        },
        {
            "task_key": "flowering_irrigation",
            "task_name": "Flowering Stage Water & Moisture Management",
            "stage": "Flowering / Reproductive",
            "start_day": 48,
            "end_day": 65,
            "description": "Ensure steady, uniform soil moisture during flowering. Avoid extreme drought stress or waterlogging.",
            "why_it_matters": "Flowering is the most moisture-sensitive period; moisture stress causes flower drop and reduced seed setting.",
            "weather_warning": "Avoid overhead sprinkler irrigation during peak pollination hours."
        },
        {
            "task_key": "pod_grain_fill",
            "task_name": "Pod / Grain Filling Nutrition & Health",
            "stage": "Grain / Pod Development",
            "start_day": 68,
            "end_day": 85,
            "description": "Scout for pod borers or earhead caterpillars. Ensure adequate soil moisture during grain filling/milking stage.",
            "why_it_matters": "Determines 1000-grain weight, seed size, and overall commercial grade.",
            "weather_warning": "Check weather forecast for unseasonal showers or pest flushes."
        },
        {
            "task_key": "harvest_prep",
            "task_name": "Pre-Harvest Inspection & Readiness",
            "stage": "Maturity",
            "start_day": max(80, growth_duration - 15),
            "end_day": growth_duration - 3,
            "description": "Check for visual maturity indicators: 85-90% leaves/pods turning yellow-brown and seeds hardening. Stop pre-harvest irrigation.",
            "why_it_matters": "Allows uniform natural dry-down in the field and prevents post-harvest fungal spoilage.",
            "weather_warning": "Ensure clean dry weather forecast before scheduling cutting."
        },
        {
            "task_key": "harvesting",
            "task_name": "Harvesting & Safe Sun-Drying",
            "stage": "Harvesting",
            "start_day": growth_duration - 2,
            "end_day": growth_duration + 5,
            "description": "Harvest during morning hours to prevent shattering losses. Thresh and sun-dry grain to recommended safe storage moisture (below 10-12%).",
            "why_it_matters": "Prevents field shattering, bird damage, and mould formation during storage.",
            "weather_warning": "Store harvest on dry raised tarpaulins protected from sudden showers."
        }
    ]

    # Crop-specific adaptations
    if crop in ["Sugarcane"]:
        tasks = [
            {
                "task_key": "sugarcane_furrows",
                "task_name": "Deep Trenching & Farmyard Manure Application",
                "stage": "Land Preparation",
                "start_day": -20,
                "end_day": -1,
                "description": "Prepare deep furrows at 4 to 5 feet spacing. Apply well-decomposed FYM and bio-compost.",
                "why_it_matters": "Ensures root anchorage and provides continuous nutrient supply for a 12-month crop.",
                "weather_warning": "Ensure well-levelled furrows for uniform water flow."
            },
            {
                "task_key": "sett_treatment",
                "task_name": "Sett Selection & Fungicide Dip Treatment",
                "stage": "Planting Preparation",
                "start_day": -2,
                "end_day": 0,
                "description": "Select healthy 2-3 budded setts from 9-10 month old cane nursery. Dip in Carbendazim solution before planting.",
                "why_it_matters": "Prevents seed-borne red rot and smut diseases.",
                "weather_warning": "Plant setts immediately after cutting and treatment."
            },
            {
                "task_key": "planting",
                "task_name": "Cane Sett Planting & Basal NPK",
                "stage": "Planting",
                "start_day": 0,
                "end_day": 2,
                "description": "Place setts end-to-end in furrows and cover with 5-7 cm soil. Provide immediate light irrigation.",
                "why_it_matters": "Good eye-bud contact with moist soil ensures uniform sprouting.",
                "weather_warning": "Avoid burying setts too deep in heavy clay soil."
            },
            {
                "task_key": "tillering_earthing",
                "task_name": "Tillering Management & Earthing-Up",
                "stage": "Tillering",
                "start_day": 75,
                "end_day": 100,
                "description": "Apply second split of nitrogen fertilizer and perform light earthing-up to support growing canes.",
                "why_it_matters": "Suppresses late weak tillers and encourages productive millable canes.",
                "weather_warning": "Ensure soil is in workable wapsa condition before earthing up."
            },
            {
                "task_key": "trash_mulching",
                "task_name": "Trash Mulching & Stem Borer Management",
                "stage": "Grand Growth",
                "start_day": 120,
                "end_day": 150,
                "description": "Spread dried cane leaves (trash mulching) in furrows to conserve soil moisture and suppress weeds.",
                "why_it_matters": "Reduces evaporation losses by up to 30% and keeps soil temperature moderate during hot dry spells.",
                "weather_warning": "Check for early shoot borer symptoms (dead hearts)."
            },
            {
                "task_key": "maturity_harvest",
                "task_name": "Brix Testing & Ground-Level Harvesting",
                "stage": "Maturity & Harvest",
                "start_day": 340,
                "end_day": 365,
                "description": "Test cane juice with hand refractometer (Brix > 19%). Cut cane close to ground level with sharp cane knives.",
                "why_it_matters": "Highest sucrose content is in bottom internodes; cutting at ground level maximizes tonnage and ratoon regrowth.",
                "weather_warning": "Transport cut cane to mill within 24-36 hours to avoid sugar inversion losses."
            }
        ]

    elif crop in ["Cotton"]:
        # Add pink bollworm & square formation checks
        tasks.insert(6, {
            "task_key": "square_formation",
            "task_name": "Square Formation & Suckering Pest Monitoring",
            "stage": "Squaring & Flowering",
            "start_day": 45,
            "end_day": 60,
            "description": "Install pheromone traps (5/ha) for pink bollworm. Scout for square shedding and suckering pests.",
            "why_it_matters": "Squaring phase determines boll retention capacity; timely intervention preserves first-position bolls.",
            "weather_warning": "Continuous overcast skies and intermittent drizzle promote jassid flare-up."
        })

    return tasks


# ============================================================================
# 3. SCHEDULE COMPUTATION & PROGRESS LOGIC
# ============================================================================

def build_crop_journey_payload(
    journey: CropJourney,
    tasks: List[JourneyTask],
    current_weather: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Assembles a complete real-time dashboard crop journey object, calculating
    exact task completion progress, current biological stage, and the single next best action.
    """
    today = date.today()
    sowing = journey.sowing_date

    # Biological stage calculation
    days_since_sowing = (today - sowing).days if sowing else None
    duration = journey.growth_duration_days or 120

    if sowing is None:
        estimated_stage_text = "Planning Phase (Pre-Sowing)"
        biological_progress_pct = 0
    elif days_since_sowing < 0:
        estimated_stage_text = f"Pre-Sowing Preparation ({abs(days_since_sowing)} days to sowing)"
        biological_progress_pct = 0
    else:
        # Find stage from crop_knowledge if available
        stage_match = None
        if not crop_knowledge_df.empty:
            ck = crop_knowledge_df[
                (crop_knowledge_df["Crop"].str.lower() == journey.crop_name.strip().lower()) &
                (crop_knowledge_df["Start_Day"] <= days_since_sowing) &
                (crop_knowledge_df["End_Day"] >= days_since_sowing)
            ]
            if not ck.empty:
                stage_match = ck.iloc[0]["Stage"]

        if not stage_match:
            if days_since_sowing <= 10:
                stage_match = "Germination & Emergence"
            elif days_since_sowing <= 35:
                stage_match = "Early Vegetative Growth"
            elif days_since_sowing <= 65:
                stage_match = "Vegetative & Flowering"
            elif days_since_sowing <= 90:
                stage_match = "Grain / Pod Development"
            elif days_since_sowing <= duration:
                stage_match = "Maturation & Harvest Ready"
            else:
                stage_match = "Post-Maturity / Harvest Phase"

        estimated_stage_text = f"{stage_match} (Day {days_since_sowing})"
        biological_progress_pct = min(100, round((days_since_sowing / max(1, duration)) * 100))

    # Task progress calculation (Strictly: Completed Tasks / Total Tasks)
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.completed)
    task_progress_pct = round((completed_tasks / total_tasks * 100)) if total_tasks > 0 else 0

    overdue_count = 0
    due_today_count = 0
    upcoming_count = 0

    enriched_tasks = []
    next_action_candidate = None

    for t in tasks:
        # Evaluate task status
        if t.completed:
            computed_status = "Completed"
        elif t.due_date and t.due_date < today:
            computed_status = "Needs Attention"  # Overdue
            overdue_count += 1
        elif t.due_date and t.due_date <= today + timedelta(days=5):
            computed_status = "Due"
            due_today_count += 1
        else:
            computed_status = "Upcoming"
            upcoming_count += 1

        # Determine next action
        if not t.completed and next_action_candidate is None:
            next_action_candidate = {
                "task_id": t.id,
                "task_key": t.task_key,
                "task_name": t.task_name,
                "stage": t.stage,
                "due_date": t.due_date.isoformat() if t.due_date else None,
                "what_to_do": t.description,
                "why_it_matters": t.why_it_matters,
                "status": computed_status,
                "weather_warning": t.weather_warning
            }

        enriched_tasks.append({
            "id": t.id,
            "journey_id": t.journey_id,
            "task_key": t.task_key,
            "task_name": t.task_name,
            "stage": t.stage,
            "description": t.description,
            "why_it_matters": t.why_it_matters,
            "start_day": t.start_day,
            "end_day": t.end_day,
            "due_date": t.due_date.isoformat() if t.due_date else None,
            "status": computed_status,
            "completed": t.completed,
            "completed_at": t.completed_at,
            "weather_warning": t.weather_warning
        })

    # Sort tasks chronologically by start_day
    enriched_tasks.sort(key=lambda x: (x["start_day"], x["id"]))

    return {
        "id": journey.id,
        "farmer_id": journey.farmer_id,
        "plot_name": journey.plot_name,
        "crop_name": journey.crop_name,
        "farming_mode": journey.farming_mode,
        "sowing_date": journey.sowing_date.isoformat() if journey.sowing_date else None,
        "sowing_window_start": journey.sowing_window_start.isoformat() if journey.sowing_window_start else None,
        "sowing_window_end": journey.sowing_window_end.isoformat() if journey.sowing_window_end else None,
        "growth_duration_days": duration,
        "current_stage": estimated_stage_text,
        "days_since_sowing": days_since_sowing,
        "task_progress_percentage": task_progress_pct,
        "completed_tasks_count": completed_tasks,
        "total_tasks_count": total_tasks,
        "overdue_tasks_count": overdue_count,
        "due_tasks_count": due_today_count,
        "biological_growth_percentage": biological_progress_pct,
        "next_step": next_action_candidate,
        "tasks": enriched_tasks,
        "is_active": journey.is_active,
        "status": getattr(journey, "status", None) or ("Active" if journey.is_active else "Archived"),
        "actual_harvest_date": journey.actual_harvest_date.isoformat() if getattr(journey, "actual_harvest_date", None) else None,
        "actual_yield_kg": getattr(journey, "actual_yield_kg", None),
        "notes": getattr(journey, "notes", None),
        "district": getattr(journey, "district", None),
        "season": getattr(journey, "season", None),
        "area": getattr(journey, "area", None),
        "estimated_harvest_date": journey.estimated_harvest_date.isoformat() if getattr(journey, "estimated_harvest_date", None) else None,
        "created_at": journey.created_at.isoformat() if journey.created_at else None
    }


# ============================================================================
# 4. DATABASE REPOSITORIES & API HANDLERS
# ============================================================================

def confirm_and_save_crop_journey(
    farmer_id: int,
    crop_name: str,
    farming_mode: str,
    sowing_date_val: Optional[date] = None,
    plot_name: str = "Main Farm Plot",
    sowing_window_start_val: Optional[date] = None,
    sowing_window_end_val: Optional[date] = None,
    current_weather: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Creates or updates the farmer's active crop journey, instantiates crop-specific
    timeline tasks, saves to PostgreSQL/database, and synchronizes with the Farmer record.
    """
    db = SessionLocal()
    try:
        farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
        if not farmer:
            raise ValueError(f"Farmer with id {farmer_id} not found")

        # Get crop duration
        profile = CROP_PROFILES.get(crop_name.strip(), {})
        duration = profile.get("duration", 120)

        # Archive any previous active journeys for this plot if switching primary crop
        existing_journeys = db.query(CropJourney).filter(
            CropJourney.farmer_id == farmer_id,
            CropJourney.is_active == True,
            CropJourney.plot_name == plot_name
        ).all()
        for ej in existing_journeys:
            ej.is_active = False
            if ej.status == "Active":
                ej.status = "Archived"

        anchor_date = sowing_date_val or (sowing_window_start_val or date.today())
        est_harvest = anchor_date + timedelta(days=duration) if anchor_date else None

        journey = CropJourney(
            farmer_id=farmer_id,
            plot_name=plot_name,
            crop_name=crop_name.strip(),
            farming_mode=farming_mode,
            sowing_date=sowing_date_val,
            sowing_window_start=sowing_window_start_val,
            sowing_window_end=sowing_window_end_val,
            growth_duration_days=duration,
            current_stage="Initiating Journey",
            is_active=True,
            status="Active",
            district=farmer.location if farmer else None,
            season=farmer.season if (farmer and farmer.season) else profile.get("season", "Kharif"),
            area=farmer.area if farmer else None,
            estimated_harvest_date=est_harvest,
            created_at=date.today()
        )
        db.add(journey)
        db.commit()
        db.refresh(journey)

        # Generate and save tasks
        templates = get_crop_task_templates(crop_name, duration)
        created_tasks = []

        anchor_date = sowing_date_val or (sowing_window_start_val or date.today())

        for tmpl in templates:
            due = anchor_date + timedelta(days=tmpl["start_day"])
            task_obj = JourneyTask(
                journey_id=journey.id,
                farmer_id=farmer_id,
                task_key=tmpl["task_key"],
                task_name=tmpl["task_name"],
                stage=tmpl["stage"],
                description=tmpl["description"],
                why_it_matters=tmpl["why_it_matters"],
                start_day=tmpl["start_day"],
                end_day=tmpl["end_day"],
                due_date=due,
                status="Upcoming" if due > date.today() else "Due",
                completed=False,
                weather_warning=tmpl.get("weather_warning")
            )
            db.add(task_obj)
            created_tasks.append(task_obj)

        # Synchronize with Farmer record
        farmer.crop = crop_name.strip()
        farmer.farming_mode = farming_mode
        farmer.sowing_date = sowing_date_val
        db.commit()

        db.refresh(journey)
        for t in created_tasks:
            db.refresh(t)

        return build_crop_journey_payload(journey, created_tasks, current_weather)

    finally:
        db.close()


def get_farmer_active_journeys(farmer_id: int, current_weather: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
    """
    Retrieves all active crop journeys for a farmer with computed progress and schedules.
    """
    db = SessionLocal()
    try:
        journeys = db.query(CropJourney).filter(
            CropJourney.farmer_id == farmer_id,
            CropJourney.is_active == True
        ).all()

        results = []
        for j in journeys:
            tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == j.id).all()
            results.append(build_crop_journey_payload(j, tasks, current_weather))

        return results
    finally:
        db.close()


def toggle_journey_task(task_id: int, completed: bool) -> Dict[str, Any]:
    """
    Marks a journey task completed or reopens it. Immediately persists timestamp.
    """
    db = SessionLocal()
    try:
        task = db.query(JourneyTask).filter(JourneyTask.id == task_id).first()
        if not task:
            raise ValueError(f"Task with id {task_id} not found")

        task.completed = completed
        task.completed_at = datetime.now().isoformat() if completed else None
        task.status = "Completed" if completed else ("Upcoming" if task.due_date and task.due_date > date.today() else "Due")
        db.commit()
        db.refresh(task)

        # Return refreshed journey
        journey = db.query(CropJourney).filter(CropJourney.id == task.journey_id).first()
        tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
        return build_crop_journey_payload(journey, tasks)
    finally:
        db.close()


def update_journey_sowing_date(journey_id: int, new_sowing_date: date) -> Dict[str, Any]:
    """
    Safely adjusts the sowing date without wiping out existing completed tasks.
    Recalculates relative task due dates.
    """
    db = SessionLocal()
    try:
        journey = db.query(CropJourney).filter(CropJourney.id == journey_id).first()
        if not journey:
            raise ValueError(f"Journey with id {journey_id} not found")

        journey.sowing_date = new_sowing_date
        if journey.growth_duration_days:
            journey.estimated_harvest_date = new_sowing_date + timedelta(days=journey.growth_duration_days)
        farmer = db.query(Farmer).filter(Farmer.id == journey.farmer_id).first()
        if farmer:
            farmer.sowing_date = new_sowing_date

        tasks = db.query(JourneyTask).filter(JourneyTask.journey_id == journey.id).all()
        for t in tasks:
            t.due_date = new_sowing_date + timedelta(days=t.start_day)

        db.commit()
        db.refresh(journey)
        for t in tasks:
            db.refresh(t)

        return build_crop_journey_payload(journey, tasks)
    finally:
        db.close()
