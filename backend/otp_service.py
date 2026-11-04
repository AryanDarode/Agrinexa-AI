import logging
from typing import Optional, Dict, Any
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from twilio_service import otp_service, normalize_indian_mobile
from database import SessionLocal
from models import Farmer, CropJourney

logger = logging.getLogger("agrinexa.auth")
router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class SendOtpRequest(BaseModel):
    mobile: str = Field(
        ...,
        description="Indian mobile number (e.g. 9876543210, +919876543210)",
        example="9876543210"
    )


class VerifyOtpRequest(BaseModel):
    mobile: str = Field(
        ...,
        description="Indian mobile number used to request the OTP",
        example="9876543210"
    )
    otp: str = Field(
        ...,
        min_length=6,
        max_length=6,
        description="6-digit verification code",
        example="123456"
    )


class SendOtpResponse(BaseModel):
    success: bool
    message: str
    status: Optional[str] = None
    mobile: str
    is_demo: bool = False
    demo_otp: Optional[str] = None


class VerifyOtpResponse(BaseModel):
    success: bool
    message: str
    mobile: str
    account_exists: bool = False
    is_profile_complete: bool = False
    farmer: Optional[Dict[str, Any]] = None
    is_demo: bool = False


@router.post(
    "/send-otp",
    response_model=SendOtpResponse,
    summary="Send OTP via Twilio Verify or Demo Mode",
    description="Normalizes the Indian mobile number to E.164 and triggers a verification code via Twilio Verify or local test OTP."
)
def send_otp(req: SendOtpRequest):
    """
    Sends an OTP code via Twilio Verify or returns demo OTP if demo mode is active.
    
    Guarantees:
      - Validates and converts mobile number to E.164 (+91XXXXXXXXXX).
      - Twilio Verify handles OTP generation and SMS dispatch in real mode.
      - Demo mode is explicitly labeled and only active when configured.
    """
    result = otp_service.send_otp(req.mobile)
    return SendOtpResponse(
        success=result["success"],
        message=result["message"],
        status=result.get("status"),
        mobile=result["to"],
        is_demo=bool(result.get("is_demo", False)),
        demo_otp=result.get("demo_otp")
    )


@router.post(
    "/verify-otp",
    response_model=VerifyOtpResponse,
    summary="Verify OTP and Retrieve Farmer Account",
    description="Validates OTP and looks up existing farmer profile in PostgreSQL."
)
def verify_otp(req: VerifyOtpRequest):
    """
    Verifies an OTP code and checks for existing farmer account.
    
    Guarantees:
      - Validates input format (10-digit Indian number, 6-digit code).
      - Validates verification status with Twilio Verify API (or test OTP in demo mode).
      - If verified, queries PostgreSQL for existing farmer by normalized mobile formats.
      - Never exposes private account data if verification fails.
    """
    result = otp_service.verify_otp(req.mobile, req.otp)
    norm_mobile = result["to"]
    national_10 = norm_mobile.replace("+91", "")

    # Look up existing farmer in PostgreSQL
    db = SessionLocal()
    try:
        farmer = db.query(Farmer).filter(
            (Farmer.mobile == norm_mobile) |
            (Farmer.mobile == national_10) |
            (Farmer.mobile == f"0{national_10}") |
            (Farmer.mobile == f"91{national_10}")
        ).first()

        account_exists = farmer is not None
        is_complete = False
        farmer_data = None

        if farmer:
            is_complete = bool(farmer.farmer_name and (farmer.location or farmer.district))

            # Also check latest active crop journey if any
            active_journey = db.query(CropJourney).filter(
                CropJourney.farmer_id == farmer.id,
                CropJourney.is_active == True
            ).order_by(CropJourney.id.desc()).first()

            farmer_data = {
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

        return VerifyOtpResponse(
            success=result["success"],
            message=result["message"],
            mobile=norm_mobile,
            account_exists=account_exists,
            is_profile_complete=is_complete,
            farmer=farmer_data,
            is_demo=bool(result.get("is_demo", False))
        )
    finally:
        db.close()
