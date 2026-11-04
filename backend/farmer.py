from datetime import date

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from sqlalchemy.orm import Session

from database import SessionLocal
from models import Farmer, FarmRecord, CropJourney


router = APIRouter(
    prefix="/api/farmers",
    tags=["Farmers"]
)


from typing import Optional, Dict, Any
from twilio_service import normalize_indian_mobile

# -----------------------------
# Farmer Profile Models
# -----------------------------

from pydantic import BaseModel, field_validator

class FarmerCreate(BaseModel):

    farmer_name: str
    mobile: str
    location: str
    area: float
    farming_mode: Optional[str] = "already_sown" # "plan_before_sowing" | "already_sown"
    season: Optional[str] = None
    crop: Optional[str] = None
    sowing_date: Optional[date] = None
    district: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    preferred_language: Optional[str] = "en"
    avatar: Optional[str] = "default"

    @field_validator("sowing_date", mode="before")
    @classmethod
    def empty_date_to_none(cls, v):
        if v == "" or v is None:
            return None
        return v

    @field_validator("crop", "season", "farming_mode", "district", "state", "preferred_language", "avatar", mode="before")
    @classmethod
    def empty_str_to_none(cls, v):
        if isinstance(v, str) and not v.strip():
            return None
        return v


class FarmerResponse(BaseModel):

    id: int
    farmer_name: str
    mobile: str
    location: str
    area: float
    farming_mode: Optional[str] = "already_sown"
    season: Optional[str] = None
    crop: Optional[str] = None
    sowing_date: Optional[date] = None
    district: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    preferred_language: Optional[str] = "en"
    avatar: Optional[str] = "default"
    is_profile_complete: Optional[bool] = True

    class Config:
        from_attributes = True


class UpdateLanguageRequest(BaseModel):
    preferred_language: str


class UpdateAvatarRequest(BaseModel):
    avatar: str


# -----------------------------
# Farm Record Models
# -----------------------------

class FarmRecordCreate(BaseModel):

    crop: str
    season: str
    area: float
    sowing_date: date
    year: int


class FarmRecordResponse(BaseModel):

    id: int
    farmer_id: int
    crop: str
    season: str
    area: float
    sowing_date: date
    year: int

    class Config:
        from_attributes = True


# -----------------------------
# Create or Update Farmer (Zero Duplicates)
# -----------------------------

@router.post(
    "",
    response_model=FarmerResponse
)
def create_farmer(
    farmer_data: FarmerCreate
):
    db: Session = SessionLocal()

    try:
        try:
            norm_mobile = normalize_indian_mobile(farmer_data.mobile)
        except Exception:
            norm_mobile = farmer_data.mobile.strip()

        national_10 = norm_mobile.replace("+91", "")

        mode = farmer_data.farming_mode or ("already_sown" if farmer_data.crop else "plan_before_sowing")
        district = farmer_data.district or (farmer_data.location.split(",")[0].strip() if farmer_data.location else None)
        state = farmer_data.state or "Maharashtra"
        location = farmer_data.location or (f"{district}, {state}" if district else "Pune")
        lang = farmer_data.preferred_language or "en"
        avatar = farmer_data.avatar or "default"

        # Check if farmer with this mobile already exists
        existing_farmer = db.query(Farmer).filter(
            (Farmer.mobile == norm_mobile) | (Farmer.mobile == national_10)
        ).first()

        if existing_farmer:
            # Update existing profile — never duplicate!
            existing_farmer.farmer_name = farmer_data.farmer_name
            existing_farmer.mobile = norm_mobile
            existing_farmer.location = location
            existing_farmer.district = district
            existing_farmer.state = state
            if farmer_data.latitude is not None:
                existing_farmer.latitude = farmer_data.latitude
            if farmer_data.longitude is not None:
                existing_farmer.longitude = farmer_data.longitude
            existing_farmer.area = farmer_data.area
            existing_farmer.farming_mode = mode
            if farmer_data.season:
                existing_farmer.season = farmer_data.season
            if farmer_data.crop:
                existing_farmer.crop = farmer_data.crop
            if farmer_data.sowing_date:
                existing_farmer.sowing_date = farmer_data.sowing_date
            if farmer_data.preferred_language:
                existing_farmer.preferred_language = farmer_data.preferred_language
            if farmer_data.avatar:
                existing_farmer.avatar = farmer_data.avatar
            existing_farmer.is_profile_complete = True

            db.commit()
            db.refresh(existing_farmer)
            return existing_farmer

        farmer = Farmer(
            farmer_name=farmer_data.farmer_name,
            mobile=norm_mobile,
            location=location,
            district=district,
            state=state,
            latitude=farmer_data.latitude,
            longitude=farmer_data.longitude,
            area=farmer_data.area,
            farming_mode=mode,
            season=farmer_data.season or ("Not sure" if mode == "plan_before_sowing" else None),
            crop=farmer_data.crop if mode == "already_sown" else (farmer_data.crop or None),
            sowing_date=farmer_data.sowing_date if mode == "already_sown" else (farmer_data.sowing_date or None),
            preferred_language=lang,
            avatar=avatar,
            is_profile_complete=True
        )

        db.add(farmer)
        db.commit()
        db.refresh(farmer)

        return farmer

    finally:
        db.close()


# -----------------------------
# Get Farmer
# -----------------------------

@router.get(
    "/{farmer_id}",
    response_model=FarmerResponse
)
def get_farmer(
    farmer_id: int
):

    db: Session = SessionLocal()

    try:

        farmer = (
            db.query(Farmer)
            .filter(Farmer.id == farmer_id)
            .first()
        )

        if farmer is None:
            raise HTTPException(
                status_code=404,
                detail="Farmer not found."
            )

        return farmer

    finally:
        db.close()


# -----------------------------
# Update Farmer
# -----------------------------

@router.put(
    "/{farmer_id}",
    response_model=FarmerResponse
)
def update_farmer(
    farmer_id: int,
    farmer_data: FarmerCreate
):

    db: Session = SessionLocal()

    try:

        farmer = (
            db.query(Farmer)
            .filter(Farmer.id == farmer_id)
            .first()
        )

        if farmer is None:
            raise HTTPException(
                status_code=404,
                detail="Farmer not found."
            )

        mode = farmer_data.farming_mode or farmer.farming_mode or ("already_sown" if farmer_data.crop else "plan_before_sowing")
        district = farmer_data.district or (farmer_data.location.split(",")[0].strip() if farmer_data.location else farmer.district)
        state = farmer_data.state or farmer.state or "Maharashtra"
        location = farmer_data.location or (f"{district}, {state}" if district else farmer.location)

        farmer.farmer_name = farmer_data.farmer_name
        try:
            farmer.mobile = normalize_indian_mobile(farmer_data.mobile)
        except Exception:
            farmer.mobile = farmer_data.mobile
        farmer.location = location
        farmer.district = district
        farmer.state = state
        if farmer_data.latitude is not None:
            farmer.latitude = farmer_data.latitude
        if farmer_data.longitude is not None:
            farmer.longitude = farmer_data.longitude
        farmer.area = farmer_data.area
        farmer.farming_mode = mode
        farmer.season = farmer_data.season or farmer.season
        farmer.crop = farmer_data.crop
        farmer.sowing_date = farmer_data.sowing_date
        if farmer_data.preferred_language:
            farmer.preferred_language = farmer_data.preferred_language
        if farmer_data.avatar:
            farmer.avatar = farmer_data.avatar
        farmer.is_profile_complete = True

        db.commit()
        db.refresh(farmer)

        return farmer

    finally:
        db.close()


# -----------------------------
# Get Farmer by Verified Mobile (Returning Farmer Lookup)
# -----------------------------

@router.get(
    "/by-mobile/{mobile}"
)
def get_farmer_by_mobile(
    mobile: str
):
    db: Session = SessionLocal()

    try:
        try:
            norm_mobile = normalize_indian_mobile(mobile)
        except Exception:
            norm_mobile = mobile.strip()

        national_10 = norm_mobile.replace("+91", "")

        farmer = (
            db.query(Farmer)
            .filter(
                (Farmer.mobile == norm_mobile) |
                (Farmer.mobile == national_10) |
                (Farmer.mobile == f"0{national_10}") |
                (Farmer.mobile == f"91{national_10}")
            )
            .first()
        )

        if farmer is None:
            raise HTTPException(
                status_code=404,
                detail=f"Farmer with mobile {mobile} not found."
            )

        # Retrieve their active crop journey if available
        active_journey = (
            db.query(CropJourney)
            .filter(CropJourney.farmer_id == farmer.id, CropJourney.is_active == True)
            .order_by(CropJourney.id.desc())
            .first()
        )

        is_complete = bool(farmer.farmer_name and (farmer.location or farmer.district))

        return {
            "status": "success",
            "account_exists": True,
            "is_profile_complete": is_complete,
            "farmer": {
                "id": farmer.id,
                "farmer_name": farmer.farmer_name,
                "mobile": farmer.mobile,
                "location": farmer.location,
                "district": farmer.district,
                "state": farmer.state,
                "latitude": farmer.latitude,
                "longitude": farmer.longitude,
                "area": farmer.area,
                "farming_mode": farmer.farming_mode or "already_sown",
                "season": farmer.season,
                "crop": farmer.crop,
                "sowing_date": farmer.sowing_date.isoformat() if farmer.sowing_date else None,
                "preferred_language": farmer.preferred_language or "en",
                "avatar": farmer.avatar or "default",
                "is_profile_complete": is_complete,
                "active_crop": active_journey.crop_name if active_journey else farmer.crop,
                "active_sowing_date": active_journey.sowing_date.isoformat() if (active_journey and active_journey.sowing_date) else (farmer.sowing_date.isoformat() if farmer.sowing_date else None)
            }
        }

    finally:
        db.close()


# -----------------------------
# Update Farmer Preferred Language
# -----------------------------

@router.patch(
    "/{farmer_id}/language"
)
def update_farmer_language(
    farmer_id: int,
    req: UpdateLanguageRequest
):
    db: Session = SessionLocal()

    try:
        farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
        if not farmer:
            raise HTTPException(status_code=404, detail="Farmer not found")

        farmer.preferred_language = req.preferred_language
        db.commit()
        return {
            "status": "success",
            "farmer_id": farmer_id,
            "preferred_language": farmer.preferred_language
        }
    finally:
        db.close()


# -----------------------------
# Update Farmer Avatar
# -----------------------------

@router.patch(
    "/{farmer_id}/avatar"
)
def update_farmer_avatar(
    farmer_id: int,
    req: UpdateAvatarRequest
):
    db: Session = SessionLocal()

    try:
        farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
        if not farmer:
            raise HTTPException(status_code=404, detail="Farmer not found")

        farmer.avatar = req.avatar
        db.commit()
        return {
            "status": "success",
            "farmer_id": farmer_id,
            "avatar": farmer.avatar
        }
    finally:
        db.close()


# -----------------------------
# Add Farm Record
# -----------------------------

@router.post(
    "/{farmer_id}/records",
    response_model=FarmRecordResponse
)
def create_farm_record(
    farmer_id: int,
    record_data: FarmRecordCreate
):

    db: Session = SessionLocal()

    try:

        farmer = (
            db.query(Farmer)
            .filter(Farmer.id == farmer_id)
            .first()
        )

        if farmer is None:
            raise HTTPException(
                status_code=404,
                detail="Farmer not found."
            )

        farm_record = FarmRecord(
            farmer_id=farmer_id,
            crop=record_data.crop,
            season=record_data.season,
            area=record_data.area,
            sowing_date=record_data.sowing_date,
            year=record_data.year
        )

        db.add(farm_record)
        db.commit()
        db.refresh(farm_record)

        return farm_record

    finally:
        db.close()


# -----------------------------
# Get Farm History
# -----------------------------

@router.get(
    "/{farmer_id}/records",
    response_model=list[FarmRecordResponse]
)
def get_farm_records(
    farmer_id: int
):

    db: Session = SessionLocal()

    try:

        farmer = (
            db.query(Farmer)
            .filter(Farmer.id == farmer_id)
            .first()
        )

        if farmer is None:
            raise HTTPException(
                status_code=404,
                detail="Farmer not found."
            )

        records = (
            db.query(FarmRecord)
            .filter(FarmRecord.farmer_id == farmer_id)
            .order_by(FarmRecord.year.desc())
            .all()
        )

        return records

    finally:
        db.close()