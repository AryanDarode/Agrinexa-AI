from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from pydantic import BaseModel

from database import Base, engine
from models import Farmer, FarmRecord
from farmer import router as farmer_router
from otp_service import router as otp_router
from farming_history import router as farming_history_router
from crop_rotation_advisor import router as rotation_advisor_router

from ai_assistant import ask_agrinexa

from weather import get_weather

from crop_recommendation import (
    final_crop_recommendation,
    get_soil_profile_by_color,
    recommend_fertilizer,
    get_current_crop_stage
)

from irrigation import irrigation_recommendation
from pest import pest_disease_advisory
from yield_prediction import predict_yield


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI()


# Farmer API
app.include_router(farmer_router)

# Auth & OTP API
app.include_router(otp_router)

# Farming History API
app.include_router(farming_history_router)

# Next Crop & Soil Recovery Advisor API
app.include_router(rotation_advisor_router)


# CORS
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://agrinexa-ai-farm.vercel.app"
]

# Allow additional origins through environment variables
extra_origins = os.getenv("CORS_ORIGINS", "")

allowed_origins.extend(
    origin.strip()
    for origin in extra_origins.split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Agrinexa Backend is running!"
    }


from datetime import date
from typing import Optional
from districts import search_districts, reverse_geocode_coordinates, normalize_district_name
from crop_journey import (
    calculate_sowing_window,
    confirm_and_save_crop_journey,
    get_farmer_active_journeys,
    toggle_journey_task,
    update_journey_sowing_date
)

class ConfirmJourneyRequest(BaseModel):
    farmer_id: int
    crop_name: str
    farming_mode: str = "already_sown"
    sowing_date: Optional[date] = None
    plot_name: str = "Main Farm Plot"
    sowing_window_start: Optional[date] = None
    sowing_window_end: Optional[date] = None

class ToggleTaskRequest(BaseModel):
    completed: bool

class UpdateSowingDateRequest(BaseModel):
    sowing_date: date

@app.get("/api/weather")
def weather(city: Optional[str] = None, lat: Optional[float] = None, lon: Optional[float] = None):
    return get_weather(city=city, lat=lat, lon=lon)


@app.get("/api/districts/search")
def api_search_districts(q: str = "", state: Optional[str] = None, limit: int = 15):
    return search_districts(query=q, state=state, limit=limit)


@app.get("/api/districts/reverse-geocode")
def api_reverse_geocode(lat: float, lon: float):
    return reverse_geocode_coordinates(lat=lat, lon=lon)


@app.get("/api/crop-journey/sowing-window")
def api_sowing_window(crop: str, district: str, season: Optional[str] = None):
    weather_info = get_weather(city=district)
    return calculate_sowing_window(crop_name=crop, district=district, season=season, current_weather=weather_info)


@app.get("/api/crop-journey/active")
def api_active_journeys(farmer_id: int, district: Optional[str] = None):
    weather_info = get_weather(city=district) if district else None
    return get_farmer_active_journeys(farmer_id=farmer_id, current_weather=weather_info)


@app.post("/api/crop-journey/confirm")
def api_confirm_journey(req: ConfirmJourneyRequest):
    return confirm_and_save_crop_journey(
        farmer_id=req.farmer_id,
        crop_name=req.crop_name,
        farming_mode=req.farming_mode,
        sowing_date_val=req.sowing_date,
        plot_name=req.plot_name,
        sowing_window_start_val=req.sowing_window_start,
        sowing_window_end_val=req.sowing_window_end
    )


@app.put("/api/crop-journey/tasks/{task_id}/toggle")
def api_toggle_task(task_id: int, req: ToggleTaskRequest):
    return toggle_journey_task(task_id=task_id, completed=req.completed)


@app.put("/api/crop-journey/{journey_id}/update-sowing-date")
def api_update_sowing_date(journey_id: int, req: UpdateSowingDateRequest):
    return update_journey_sowing_date(journey_id=journey_id, new_sowing_date=req.sowing_date)



@app.get("/api/recommend-crops")
def recommend_crops(
    district: str,
    season: str = "Kharif",
    month: int = None
):
    result = final_crop_recommendation(
        district,
        season,
        top_n=5,
        month=month
    )

    if isinstance(result, dict):
        return result

    target_season = result.attrs.get("target_season", season)
    calendar_guidance = result.attrs.get("calendar_guidance")
    score_disclaimer = result.attrs.get("score_disclaimer")
    soil_profile = get_soil_profile_by_color(district)

    import math
    clean_recs = []
    for r in result.to_dict(orient="records"):
        clean_r = {}
        for k, v in r.items():
            if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
                clean_r[k] = None
            else:
                clean_r[k] = v
        clean_recs.append(clean_r)

    return {
        "Status": "Success",
        "District": district,
        "Season": target_season,
        "Requested_Season": season,
        "Calendar_Guidance": calendar_guidance,
        "Score_Type": "Recommendation Score (0-100)",
        "Score_Disclaimer": score_disclaimer,
        "Soil_Profile": soil_profile,
        "Recommendations": clean_recs
    }


@app.get("/api/soil-profile")
def soil_profile(district: str):

    result = get_soil_profile_by_color(
        district
    )

    if result is None:
        return {
            "Status": "Unavailable",
            "Message": "Soil profile is not available for this district."
        }

    return {
        "Status": "Success",
        "Soil_Profile": result
    }


@app.get("/api/recommend-fertilizer")
def fertilizer_recommendation(
    crop: str,
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    ph: float
):

    result = recommend_fertilizer(
        crop,
        nitrogen,
        phosphorus,
        potassium,
        ph
    )

    return result


@app.get("/api/crop-stage")
def crop_stage(
    crop: str,
    crop_age_days: int
):

    result = get_current_crop_stage(
        crop,
        crop_age_days
    )

    return result


@app.get("/api/irrigation")
def irrigation(
    crop: str,
    crop_stage: str,
    rainfall: float,
    temperature: float,
    humidity: float
):

    result = irrigation_recommendation(
        crop,
        crop_stage,
        rainfall,
        temperature,
        humidity
    )

    return result


@app.get("/api/pest-risk")
def pest_risk(
    crop: str,
    crop_stage: str,
    rainfall: float,
    temperature: float,
    humidity: float
):

    return pest_disease_advisory(
        crop,
        crop_stage,
        rainfall,
        temperature,
        humidity
    )


@app.get("/api/yield-prediction")
def yield_prediction(
    crop: str,
    area_ha: float,
    year: int,
    temperature: float,
    humidity: float,
    ph: float,
    rainfall: float,
    wind_speed: float
):

    return predict_yield(
        crop,
        area_ha,
        year,
        temperature,
        humidity,
        ph,
        rainfall,
        wind_speed
    )


class AIRequest(BaseModel):

    question: str

    context: dict = {}

    language: str = "en-IN"


@app.post("/api/ai-assistant")
def ai_assistant(
    request: AIRequest
):

    return ask_agrinexa(
        request.question,
        request.context,
        request.language
    )