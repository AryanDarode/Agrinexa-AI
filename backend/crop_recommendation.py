import os
import pandas as pd


# ==========================================
# DATASET PATHS
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_DIR = os.path.join(
    BASE_DIR,
    "..",
    "datasets"
)

CROP_DATASET = os.path.join(
    DATASET_DIR,
    "crop_production_yield.csv"
)

FERTILIZER_DATASET = os.path.join(
    DATASET_DIR,
    "crop_fertilizer.csv"
)


# ==========================================
# LOAD DATASETS
# ==========================================

crop_data = pd.read_csv(CROP_DATASET)

fertilizer = pd.read_csv(FERTILIZER_DATASET)


# ==========================================
# CLEAN COLUMN VALUES
# ==========================================

crop_data["State_Name"] = (
    crop_data["State_Name"]
    .astype(str)
    .str.strip()
)

crop_data["District_Name"] = (
    crop_data["District_Name"]
    .astype(str)
    .str.strip()
)

crop_data["Season"] = (
    crop_data["Season"]
    .astype(str)
    .str.strip()
)

crop_data["Crop"] = (
    crop_data["Crop"]
    .astype(str)
    .str.strip()
)


fertilizer["District_Name"] = (
    fertilizer["District_Name"]
    .astype(str)
    .str.strip()
)

fertilizer["Soil_color"] = (
    fertilizer["Soil_color"]
    .astype(str)
    .str.strip()
)

fertilizer["Crop"] = (
    fertilizer["Crop"]
    .astype(str)
    .str.strip()
)


# ==========================================
# SELECT RELIABLE CROPS
# ==========================================

crop_counts = crop_data["Crop"].value_counts()

reliable_crops = crop_counts[
    crop_counts >= 1000
]


# ==========================================
# REMOVE AGGREGATE / OTHER CATEGORIES
# ==========================================

aggregate_crops = [
    crop
    for crop in reliable_crops.index
    if "total" in crop.lower()
    or crop.lower().startswith("other ")
]


final_crops = [
    crop
    for crop in reliable_crops.index
    if crop not in aggregate_crops
]


# ==========================================
# CREATE MODEL DATA
# ==========================================

crop_model_data = crop_data[
    crop_data["Crop"].isin(final_crops)
].copy()


# ==========================================
# MAHARASHTRA DATA
# ==========================================

maharashtra_data = crop_model_data[
    crop_model_data["State_Name"].str.lower()
    == "maharashtra"
].copy()


# ==========================================
# DISTRICT + SEASON + CROP COUNTS
# ==========================================

district_season_counts = (

    maharashtra_data

    .groupby(
        [
            "District_Name",
            "Season",
            "Crop"
        ]
    )

    .size()

    .reset_index(
        name="Records"
    )
)


# ==========================================
# SUITABILITY PERCENTAGE
# ==========================================

district_season_counts[
    "Suitability_Percentage"
] = (

    district_season_counts["Records"]

    /

    district_season_counts.groupby(
        [
            "District_Name",
            "Season"
        ]
    )["Records"].transform("sum")

) * 100


# ==========================================
# DISTRICT ALIASES & NORMALIZATION
# Maps new administrative names & common variants
# ==========================================

DISTRICT_ALIASES = {
    "ahilyanagar": "ahmednagar",
    "ahmednagar": "ahmednagar",
    "chhatrapati sambhajinagar": "aurangabad",
    "sambhajinagar": "aurangabad",
    "aurangabad": "aurangabad",
    "dharashiv": "osmanabad",
    "osmanabad": "osmanabad",
    "beed": "beed",
    "bid": "beed",
    "buldhana": "buldhana",
    "buldana": "buldhana",
    "gondia": "gondiya",
    "gondiya": "gondiya",
    "mumbai": "mumbai",
    "raigad": "raigarh",
}

def clean_district_name(district: str) -> str:
    """
    Normalizes district names from user input, GPS reverse geocoding, or database.
    Strips country/state suffixes (e.g. 'Pune, Maharashtra' -> 'pune').
    Strips administrative tokens (e.g. 'Pune District' -> 'pune').
    Maps known historical and administrative aliases.
    """
    if not district or not isinstance(district, str):
        return ""
    base = district.split(",")[0].strip()
    raw = base.lower()
    for suffix in [" district", " subdistrict", " taluka", " division", " city"]:
        if raw.endswith(suffix):
            raw = raw[:-len(suffix)].strip()
    return DISTRICT_ALIASES.get(raw, raw)

def get_soil_profile_by_color(district):
    clean_dist = clean_district_name(district)
    if not clean_dist:
        return None

    district_data = fertilizer[
        fertilizer["District_Name"]
        .str.lower()
        == clean_dist
    ].copy()

    if district_data.empty:

        return None

    soil_color = (
        district_data["Soil_color"]
        .mode()[0]
    )

    soil_data = fertilizer[
        fertilizer["Soil_color"]
        .str.lower()
        == soil_color.lower()
    ].copy()

    profile = {

        "District": district,

        "Soil_color": soil_color,

        "Nitrogen": float(
            soil_data["Nitrogen"].median()
        ),

        "Phosphorus": float(
            soil_data["Phosphorus"].median()
        ),

        "Potassium": float(
            soil_data["Potassium"].median()
        ),

        "pH": float(
            soil_data["pH"].median()
        ),

        "Records": len(soil_data),

        "Source": "Regional soil-color profile"
    }

    return profile


# ==========================================
# CROP NAME MAPPING
# ==========================================

crop_name_mapping = {

    "Arhar/Tur": "Tur",

    "Moong(Green Gram)": "Moong",

    "Cotton(lint)": "Cotton",

    "Soyabean": "Soybean",

    "Gram": "Gram",

    "Urad": "Urad",

    "Groundnut": "Groundnut",

    "Rice": "Rice",

    "Maize": "Maize",

    "Jowar": "Jowar",

    "Wheat": "Wheat",

    "Masoor": "Masoor",

    "Sugarcane": "Sugarcane",

    "Ginger": "Ginger",

    "Turmeric": "Turmeric"
}


# ==========================================
# SOIL COMPATIBILITY
# ==========================================

def calculate_soil_compatibility(
    district,
    crop
):

    soil = get_soil_profile_by_color(
        district
    )

    if soil is None:

        return {
            "Status": "Unavailable",
            "Message":
                "Soil profile is not available for this district."
        }


    crop_data = fertilizer[
        fertilizer["Crop"]
        .str.lower()
        == crop.strip().lower()
    ]


    if crop_data.empty:

        return {
            "Status": "Unavailable",
            "Message":
                f"No soil profile available for {crop}."
        }


    crop_profile = {

        "Nitrogen":
            crop_data["Nitrogen"].median(),

        "Phosphorus":
            crop_data["Phosphorus"].median(),

        "Potassium":
            crop_data["Potassium"].median(),

        "pH":
            crop_data["pH"].median()
    }


    def similarity(actual, target):

        if target == 0:

            return (
                100
                if actual == 0
                else 0
            )

        difference = (
            abs(actual - target)
            / target
        )

        score = 100 * (
            1 - difference
        )

        return max(
            0,
            min(100, score)
        )


    nitrogen_score = similarity(
        soil["Nitrogen"],
        crop_profile["Nitrogen"]
    )


    phosphorus_score = similarity(
        soil["Phosphorus"],
        crop_profile["Phosphorus"]
    )


    potassium_score = similarity(
        soil["Potassium"],
        crop_profile["Potassium"]
    )


    ph_score = similarity(
        soil["pH"],
        crop_profile["pH"]
    )


    final_score = (

        nitrogen_score * 0.25

        + phosphorus_score * 0.25

        + potassium_score * 0.25

        + ph_score * 0.25

    )


    return {

        "Status": "Available",

        "Crop": crop,

        "District": district,

        "Soil_color":
            soil["Soil_color"],

        "Score":
            round(final_score, 2),

        "Nitrogen_Score":
            round(nitrogen_score, 2),

        "Phosphorus_Score":
            round(phosphorus_score, 2),

        "Potassium_Score":
            round(potassium_score, 2),

        "pH_Score":
            round(ph_score, 2),

        "Estimated_Soil": {

            "Nitrogen":
                soil["Nitrogen"],

            "Phosphorus":
                soil["Phosphorus"],

            "Potassium":
                soil["Potassium"],

            "pH":
                soil["pH"]
        },

        "Crop_Profile": {

            "Nitrogen":
                round(
                    float(
                        crop_profile["Nitrogen"]
                    ),
                    2
                ),

            "Phosphorus":
                round(
                    float(
                        crop_profile["Phosphorus"]
                    ),
                    2
                ),

            "Potassium":
                round(
                    float(
                        crop_profile["Potassium"]
                    ),
                    2
                ),

            "pH":
                round(
                    float(
                        crop_profile["pH"]
                    ),
                    2
                )
        }
    }


# ==========================================
# GET SOIL SCORE
# ==========================================

def get_soil_score(
    district,
    crop
):

    fertilizer_crop = (
        crop_name_mapping.get(
            crop,
            crop
        )
    )

    result = calculate_soil_compatibility(
        district,
        fertilizer_crop
    )

    if result["Status"] != "Available":

        return None

    return float(
        result["Score"]
    )


# ==========================================
# REGIONAL AGRICULTURAL CALENDAR (MAHARASHTRA)
# ==========================================

REGIONAL_AGRICULTURAL_CALENDAR = {
    "Kharif": {
        "season": "Kharif",
        "name_en": "Kharif (Monsoon)",
        "name_mr": "खरीप (पावसाळी)",
        "name_hi": "खरीफ (मानसून)",
        "months": [6, 7, 8, 9, 10],
        "sowing_window": "June - July",
        "harvesting_window": "September - October",
        "description": "Monsoon rainy season. Primary rainfed cropping window in Maharashtra.",
        "dominant_crops": ["Soybean", "Cotton", "Rice", "Maize", "Tur", "Groundnut", "Moong", "Urad"]
    },
    "Rabi": {
        "season": "Rabi",
        "name_en": "Rabi (Winter)",
        "name_mr": "रब्बी (हिवाळी)",
        "name_hi": "रबी (सर्दियों)",
        "months": [10, 11, 12, 1, 2, 3],
        "sowing_window": "October - November",
        "harvesting_window": "February - March",
        "description": "Winter post-monsoon cropping season with residual soil moisture and irrigation.",
        "dominant_crops": ["Wheat", "Gram", "Jowar", "Onion"]
    },
    "Summer": {
        "season": "Summer",
        "name_en": "Summer (Zaid)",
        "name_mr": "उन्हाळी (झायेद)",
        "name_hi": "ग्रीष्मकालीन (जायद)",
        "months": [3, 4, 5, 6],
        "sowing_window": "February - March",
        "harvesting_window": "May - June",
        "description": "Hot-weather summer cropping season requiring assured irrigation.",
        "dominant_crops": ["Groundnut", "Moong", "Maize"]
    },
    "Whole Year": {
        "season": "Whole Year",
        "name_en": "Whole Year (Annual/Perennial)",
        "name_mr": "बारमाही",
        "name_hi": "पूरे साल",
        "months": list(range(1, 13)),
        "sowing_window": "Year-round / Perennial",
        "harvesting_window": "Annual cycle (10-18 months)",
        "description": "Perennial and annual commercial cash crops.",
        "dominant_crops": ["Sugarcane", "Turmeric", "Ginger"]
    }
}

SCORE_DISCLAIMER = (
    "The suitability score is an agronomic recommendation ranking combining historical "
    "district production patterns (70%) and soil compatibility (30%). "
    "It is a recommendation score, NOT a mathematical probability of crop success."
)

def get_regional_calendar_season(month=None):
    from datetime import datetime
    if month is None:
        month = datetime.now().month

    month_names = ["", "January", "February", "March", "April", "May", "June", 
                   "July", "August", "September", "October", "November", "December"]
    curr_month_name = month_names[month] if 1 <= month <= 12 else "Current Period"

    # Maharashtra Agro-Climatic Calendar mapping:
    # June to September: Kharif
    # October: Transitional (Mid/Late Oct is start of Rabi sowing)
    # November to February: Rabi
    # March to May: Summer
    if 6 <= month <= 9:
        matched = "Kharif"
    elif month in [10, 11, 12, 1, 2]:
        matched = "Rabi"
    else:
        matched = "Summer"

    info = REGIONAL_AGRICULTURAL_CALENDAR[matched]
    return {
        "matched_season": matched,
        "month_number": month,
        "month_name": curr_month_name,
        "sowing_window": info["sowing_window"],
        "description": info["description"],
        "explanation": (
            f"You selected 'Not sure'. Based on the regional agricultural calendar for Maharashtra in {curr_month_name}, "
            f"the active cropping window is {info['name_en']} (Sowing: {info['sowing_window']}). "
            f"This season was determined from regional agro-climatic calendar data rather than silently invented. "
            f"If you plan to sow in a different season, you can select that season directly."
        )
    }

# ==========================================
# FINAL CROP RECOMMENDATION
# ==========================================

def final_crop_recommendation(
    district,
    season,
    top_n=5,
    month=None,
    allow_regional_fallback=True
):
    norm_season = (season or "").strip()
    is_not_sure = norm_season.lower() in [
        "not sure", "not_sure", "unknown", "none", "", "notsure", "null", "undefined"
    ]

    calendar_guidance = None
    if is_not_sure:
        calendar_info = get_regional_calendar_season(month)
        target_season = calendar_info["matched_season"]
        calendar_guidance = calendar_info
    else:
        target_season = norm_season

    clean_dist = clean_district_name(district)

    data = district_season_counts[
        (
            district_season_counts[
                "District_Name"
            ].str.lower()
            == clean_dist
        )
        &
        (
            district_season_counts[
                "Season"
            ].str.lower()
            == target_season.lower()
        )
    ].copy()

    evidence_source = "district_history"
    evidence_label = f"Local historical records for {clean_dist.title() if clean_dist else district} ({target_season})"

    # Tier 2: Regional Fallback if local district records are absent for this season
    if data.empty and allow_regional_fallback:
        regional_season = maharashtra_data[
            maharashtra_data["Season"].str.lower() == target_season.lower()
        ]
        if not regional_season.empty:
            crop_counts = regional_season.groupby("Crop").size().reset_index(name="Records")
            total_recs = crop_counts["Records"].sum()
            crop_counts["Suitability_Percentage"] = (crop_counts["Records"] / total_recs) * 100
            crop_counts["District_Name"] = "Maharashtra (Regional)"
            crop_counts["Season"] = target_season
            data = crop_counts
            evidence_source = "regional_history"
            evidence_label = f"Maharashtra regional historical records ({target_season})"

    if data.empty:
        available_seasons = district_season_counts[
            district_season_counts["District_Name"].str.lower() == clean_dist
        ]["Season"].unique().tolist()

        return {
            "Status": "Error",
            "Message": (
                f"No historical data found for {district} in season '{target_season}'. "
                "Crop suitability strictly depends on verified regional records."
            ),
            "District": district,
            "Requested_Season": season,
            "Target_Season": target_season,
            "Available_Seasons": available_seasons,
            "Calendar_Guidance": calendar_guidance,
            "Score_Disclaimer": SCORE_DISCLAIMER,
            "Limitation": (
                "Agrinexa does not silently invent seasons or crops. "
                f"Historical records for {district} are available in: {', '.join(available_seasons) if available_seasons else 'None'}."
            )
        }

    results = []

    for _, row in data.iterrows():
        crop = row["Crop"]
        historical_score = float(row["Suitability_Percentage"])
        soil_score = get_soil_score(district, crop)

        if soil_score is None:
            final_score = historical_score
            soil_status = "Unavailable"
        else:
            final_score = historical_score * 0.70 + soil_score * 0.30
            soil_status = "Available"

        results.append({
            "Crop": crop,
            "Historical_Score": round(historical_score, 2),
            "Soil_Score": round(soil_score, 2) if soil_score is not None else None,
            "Soil_Status": soil_status,
            "Final_Score": round(final_score, 2),
            "Score_Type": "Recommendation Score (0-100)",
            "Evidence_Source": evidence_source,
            "Evidence_Label": evidence_label,
        })

    result = pd.DataFrame(results)
    result = (
        result
        .sort_values("Final_Score", ascending=False)
        .head(top_n)
        .reset_index(drop=True)
    )

    result.attrs["calendar_guidance"] = calendar_guidance
    result.attrs["target_season"] = target_season
    result.attrs["score_disclaimer"] = SCORE_DISCLAIMER
    result.attrs["evidence_source"] = evidence_source
    result.attrs["evidence_label"] = evidence_label

    return result


# ==========================================
# TEST MESSAGE
# ==========================================

print(
    "Agrinexa crop recommendation module loaded."
)

print(
    "Final crops:",
    len(final_crops)
)

print(
    "Maharashtra records:",
    len(maharashtra_data)
)

# ==========================================
# FERTILIZER N-P-K COMPOSITION
# ==========================================

fertilizer_composition = {
    "Urea": {"N": 46, "P": 0, "K": 0},
    "DAP": {"N": 18, "P": 46, "K": 0},
    "MOP": {"N": 0, "P": 0, "K": 60},
    "SSP": {"N": 0, "P": 16, "K": 0},

    "10:10:10 NPK": {"N": 10, "P": 10, "K": 10},
    "10:26:26 NPK": {"N": 10, "P": 26, "K": 26},
    "12:32:16 NPK": {"N": 12, "P": 32, "K": 16},
    "13:32:26 NPK": {"N": 13, "P": 32, "K": 26},
    "18:46:00 NPK": {"N": 18, "P": 46, "K": 0},
    "19:19:19 NPK": {"N": 19, "P": 19, "K": 19},
    "20:20:20 NPK": {"N": 20, "P": 20, "K": 20},
    "50:26:26 NPK": {"N": 50, "P": 26, "K": 26},

    "Ammonium Sulphate": {"N": 21, "P": 0, "K": 0},

    "Chilated Micronutrient": {"N": 0, "P": 0, "K": 0},
    "Ferrous Sulphate": {"N": 0, "P": 0, "K": 0},
    "Hydrated Lime": {"N": 0, "P": 0, "K": 0},
    "Magnesium Sulphate": {"N": 0, "P": 0, "K": 0},
    "Sulphur": {"N": 0, "P": 0, "K": 0},
    "White Potash": {"N": 0, "P": 0, "K": 0}
}


# ==========================================
# AGRINEXA - SOIL NUTRIENT STATUS
# ==========================================

def assess_soil(
    crop,
    nitrogen,
    phosphorus,
    potassium,
    ph
):

    crop_data = fertilizer[
        fertilizer["Crop"].astype(str).str.strip().str.lower()
        == crop.strip().lower()
    ]

    if crop_data.empty:

        return {
            "Status": "Unavailable",
            "Message": "Crop not available in fertilizer dataset."
        }


    # Calculate average nutrient values
    n_avg = crop_data["Nitrogen"].mean()
    p_avg = crop_data["Phosphorus"].mean()
    k_avg = crop_data["Potassium"].mean()
    ph_avg = crop_data["pH"].mean()


    # Compare farmer soil with crop averages
    def status(value, average):

        if value < 0.8 * average:
            return "Low"

        elif value > 1.2 * average:
            return "High"

        else:
            return "Adequate"


    n_status = status(nitrogen, n_avg)
    p_status = status(phosphorus, p_avg)
    k_status = status(potassium, k_avg)


    # pH assessment
    if ph < ph_avg - 0.5:

        ph_status = "Low"

    elif ph > ph_avg + 0.5:

        ph_status = "High"

    else:

        ph_status = "Suitable"


    return {
        "Status": "Available",
        "Crop": crop,
        "Nitrogen": n_status,
        "Phosphorus": p_status,
        "Potassium": k_status,
        "pH": ph_status
    }


# ==========================================
# AGRINEXA - FERTILIZER RECOMMENDATION
# ==========================================

def recommend_fertilizer(
    crop,
    nitrogen,
    phosphorus,
    potassium,
    ph
):

    # Check crop
    crop_rows = fertilizer[
        fertilizer["Crop"].astype(str).str.strip().str.lower()
        == crop.strip().lower()
    ]

    if crop_rows.empty:

        return {
            "Status": "Unavailable",
            "Message": "Crop not available in fertilizer dataset."
        }


    # Assess soil
    soil = assess_soil(
        crop,
        nitrogen,
        phosphorus,
        potassium,
        ph
    )


    if soil["Status"] != "Available":

        return soil


    # Get available fertilizers for this crop
    available = (
        crop_rows["Fertilizer"]
        .dropna()
        .astype(str)
        .str.strip()
        .unique()
    )


    deficiencies = []


    if soil["Nitrogen"] == "Low":
        deficiencies.append("N")


    if soil["Phosphorus"] == "Low":
        deficiencies.append("P")


    if soil["Potassium"] == "Low":
        deficiencies.append("K")


    # No major N/P/K deficiency
    if not deficiencies:

        return {
            "Status": "Success",
            "Crop": crop,
            "Soil_Status": soil,
            "Recommendation": "No major N/P/K deficiency detected.",
            "Available_Fertilizers": list(available)
        }


    # Score fertilizers
    recommendations = []


    for fert in available:

        composition = fertilizer_composition.get(fert)


        if composition is None:
            continue


        score = 0
        nutrients = []


        if (
            "N" in deficiencies
            and composition["N"] > 0
        ):

            score += 1
            nutrients.append("N")


        if (
            "P" in deficiencies
            and composition["P"] > 0
        ):

            score += 1
            nutrients.append("P")


        if (
            "K" in deficiencies
            and composition["K"] > 0
        ):

            score += 1
            nutrients.append("K")


        if score > 0:

            recommendations.append(
                {
                    "Fertilizer": fert,
                    "Score": score,
                    "Addresses": nutrients
                }
            )


    recommendations.sort(
        key=lambda x: x["Score"],
        reverse=True
    )


    return {
        "Status": "Success",
        "Crop": crop,
        "Soil_Status": soil,
        "Deficiencies": deficiencies,
        "Recommendations": recommendations
    }
    
    # ==========================================
# CROP STAGE INTELLIGENCE
# ==========================================

import os


# Load crop knowledge dataset
crop_knowledge_path = os.path.join(
    os.path.dirname(__file__),
    "..",
    "datasets",
    "crop_knowledge.csv"
)

crop_knowledge = pd.read_csv(
    crop_knowledge_path
)


# Clean column names
crop_knowledge.columns = (
    crop_knowledge.columns
    .astype(str)
    .str.strip()
)


# Clean crop names
crop_knowledge["Crop"] = (
    crop_knowledge["Crop"]
    .astype(str)
    .str.strip()
)


# ==========================================
# GET CURRENT CROP STAGE
# ==========================================

def get_current_crop_stage(crop, crop_age_days):

    crop_data = crop_knowledge[
        crop_knowledge["Crop"].str.lower()
        == crop.strip().lower()
    ].copy()


    # Crop not available
    if crop_data.empty:

        return {
            "Status": "Unavailable",
            "Message": f"No crop-stage information available for {crop}."
        }


    # Find stage using crop age
    stage_data = crop_data[
        (crop_data["Start_Day"] <= crop_age_days)
        &
        (crop_data["End_Day"] >= crop_age_days)
    ].copy()


    # Stage not found
    if stage_data.empty:

        return {
            "Status": "Unavailable",
            "Crop": crop,
            "Crop_Age_Days": crop_age_days,
            "Message": "Crop age is outside the available stage range."
        }


    # Take matching stage
    stage = stage_data.iloc[0]


    return {
        "Status": "Success",
        "Crop": stage["Crop"],
        "Crop_Age_Days": crop_age_days,
        "Stage": stage["Stage"],
        "Start_Day": int(stage["Start_Day"]),
        "End_Day": int(stage["End_Day"]),
        "Stage_Action": stage["Stage_Action"]
    }


# ==========================================
# CALCULATE CROP AGE
# ==========================================

def calculate_crop_age(sowing_date):

    from datetime import date, datetime


    if isinstance(sowing_date, str):

        sowing_date = datetime.strptime(
            sowing_date,
            "%Y-%m-%d"
        ).date()


    today = date.today()

    crop_age = (
        today - sowing_date
    ).days


    return max(0, crop_age)

# ==========================================
# PEST / DISEASE RISK ADVISORY
# ==========================================

def pest_disease_advisory(
    crop,
    crop_stage,
    rainfall,
    temperature,
    humidity
):

    risk_score = 0

    # High humidity can increase pest/disease risk
    if humidity >= 75:
        risk_score += 2
    elif humidity >= 60:
        risk_score += 1

    # Rainfall can increase disease pressure
    if rainfall >= 20:
        risk_score += 2
    elif rainfall >= 5:
        risk_score += 1

    # Higher temperature can increase pest activity
    if temperature >= 30:
        risk_score += 2
    elif temperature >= 25:
        risk_score += 1

    # Convert score into risk level
    if risk_score >= 5:
        risk = "High"
        advice = (
            "High pest or disease risk. "
            "Monitor the crop closely and inspect leaves and stems."
        )

    elif risk_score >= 3:
        risk = "Medium"
        advice = (
            "Moderate pest or disease risk. "
            "Inspect the crop regularly and monitor for symptoms."
        )

    else:
        risk = "Low"
        advice = (
            "Low pest or disease risk. "
            "Continue monitoring the crop."
        )

    return {
        "Status": "Success",
        "Crop": crop,
        "Crop_Stage": crop_stage,
        "Rainfall_mm": rainfall,
        "Temperature_C": temperature,
        "Humidity_%": humidity,
        "Pest_Risk": risk,
        "Advice": advice
    }