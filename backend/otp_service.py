import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from twilio_service import otp_service, normalize_indian_mobile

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


class VerifyOtpResponse(BaseModel):
    success: bool
    message: str
    mobile: str


@router.post(
    "/send-otp",
    response_model=SendOtpResponse,
    summary="Send OTP via Twilio Verify",
    description="Normalizes the Indian mobile number to E.164 and triggers a verification code via Twilio Verify."
)
def send_otp(req: SendOtpRequest):
    """
    Sends an OTP code via Twilio Verify.
    
    Guarantees:
      - Validates and converts mobile number to E.164 (+91XXXXXXXXXX).
      - Twilio Verify handles OTP generation and SMS dispatch.
      - Raw OTP is NEVER generated or stored on the backend.
    """
    result = otp_service.send_otp(req.mobile)
    return SendOtpResponse(
        success=result["success"],
        message=result["message"],
        status=result.get("status"),
        mobile=result["to"]
    )


@router.post(
    "/verify-otp",
    response_model=VerifyOtpResponse,
    summary="Verify OTP via Twilio Verify",
    description="Validates the user-submitted 6-digit OTP code against Twilio Verify service."
)
def verify_otp(req: VerifyOtpRequest):
    """
    Verifies an OTP code using Twilio Verify.
    
    Guarantees:
      - Validates input format (10-digit Indian number, 6-digit code).
      - Validates verification status with Twilio Verify API.
      - Handles expired OTPs, incorrect codes, and rate limits gracefully.
    """
    result = otp_service.verify_otp(req.mobile, req.otp)
    return VerifyOtpResponse(
        success=result["success"],
        message=result["message"],
        mobile=result["to"]
    )
