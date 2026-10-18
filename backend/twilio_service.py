import os
import re
import logging
from typing import Dict, Any, Optional
from fastapi import HTTPException, status
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

logger = logging.getLogger("agrinexa.otp_service")
logging.basicConfig(level=logging.INFO)


def normalize_indian_mobile(mobile: str) -> str:
    """
    Normalizes an Indian mobile number to E.164 format (+91XXXXXXXXXX).
    
    Accepted formats:
      - 10 digits: "9876543210" -> "+919876543210"
      - With leading zero: "09876543210" -> "+919876543210"
      - With country code prefix: "919876543210" -> "+919876543210"
      - With plus and country code: "+919876543210" -> "+919876543210"
      - With whitespace, dashes, or brackets: "+91 98765-43210" -> "+919876543210"
      
    Validates:
      - Indian mobile numbers must be 10 digits starting with 6, 7, 8, or 9.
    """
    if not mobile or not isinstance(mobile, str):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mobile number is required and must be a valid string."
        )

    # Strip spaces, hyphens, parentheses, and other non-digit characters except leading '+'
    cleaned = re.sub(r"[^\d+]", "", mobile.strip())

    if cleaned.startswith("+"):
        cleaned = cleaned[1:]

    # Remove Indian country code prefix if 12 digits starting with '91'
    if cleaned.startswith("91") and len(cleaned) == 12:
        national_number = cleaned[2:]
    # Remove leading zero if 11 digits starting with '0'
    elif cleaned.startswith("0") and len(cleaned) == 11:
        national_number = cleaned[1:]
    # Direct 10-digit number
    elif len(cleaned) == 10:
        national_number = cleaned
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid phone number length. Expected a 10-digit Indian mobile number."
        )

    # Verify digits only and valid Indian mobile start digit (6, 7, 8, 9)
    if not national_number.isdigit() or len(national_number) != 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mobile number must consist of exactly 10 numeric digits."
        )

    if national_number[0] not in ("6", "7", "8", "9"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Indian mobile number. Number must start with 6, 7, 8, or 9."
        )

    return f"+91{national_number}"


class TwilioVerifyService:
    """
    Clean OTP Service layer encapsulating Twilio Verify API.
    
    Security & Architecture Guarantees:
      - Twilio Verify handles OTP generation and delivery on Twilio's infrastructure.
      - Raw OTP is NEVER generated, transmitted, or stored in this application.
      - Credentials are read securely from backend environment variables.
      - Indian mobile numbers are normalized to canonical E.164 (+91XXXXXXXXXX).
      - Graceful handling of provider errors, expired OTPs, invalid codes, and rate limits.
    """

    def __init__(
        self,
        account_sid: Optional[str] = None,
        auth_token: Optional[str] = None,
        verify_service_sid: Optional[str] = None
    ):
        self.account_sid = (account_sid or os.getenv("TWILIO_ACCOUNT_SID", "")).strip()
        self.auth_token = (auth_token or os.getenv("TWILIO_AUTH_TOKEN", "")).strip()
        self.verify_service_sid = (verify_service_sid or os.getenv("TWILIO_VERIFY_SERVICE_SID", "")).strip()
        self._client = None

    def _ensure_configured(self):
        """Verifies that all required Twilio Verify credentials are provided."""
        missing = []
        if not self.account_sid:
            missing.append("TWILIO_ACCOUNT_SID")
        if not self.auth_token:
            missing.append("TWILIO_AUTH_TOKEN")
        if not self.verify_service_sid:
            missing.append("TWILIO_VERIFY_SERVICE_SID")

        if missing:
            err_msg = (
                f"Twilio Verify credentials not configured. Missing environment variable(s): {', '.join(missing)}. "
                "Please configure them in backend/.env."
            )
            logger.error(err_msg)
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=err_msg
            )

    @property
    def client(self):
        """Lazy-loaded Twilio client instance."""
        if self._client is None:
            self._ensure_configured()
            try:
                from twilio.rest import Client
                self._client = Client(self.account_sid, self.auth_token)
            except Exception as e:
                logger.error(f"Failed to initialize Twilio Client: {e}")
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to initialize Twilio communication client."
                )
        return self._client

    def send_otp(self, mobile: str) -> Dict[str, Any]:
        """
        Initiates an OTP verification via Twilio Verify.
        Normalizes the number to E.164 and triggers SMS dispatch.
        
        Note: The OTP itself is generated and handled entirely by Twilio.
        No raw OTP is received or stored.
        """
        normalized_number = normalize_indian_mobile(mobile)
        self._ensure_configured()

        try:
            logger.info(f"Dispatching Twilio Verify OTP to {normalized_number}")
            verification = self.client.verify.v2.services(
                self.verify_service_sid
            ).verifications.create(
                to=normalized_number,
                channel="sms"
            )

            return {
                "success": True,
                "message": f"OTP successfully sent to {normalized_number}.",
                "status": verification.status,
                "to": normalized_number
            }

        except HTTPException:
            raise
        except Exception as e:
            return self._handle_twilio_error(e, context="send", number=normalized_number)

    def verify_otp(self, mobile: str, code: str) -> Dict[str, Any]:
        """
        Validates the OTP entered by the user with Twilio Verify.
        
        Checks:
          - E.164 mobile number normalization.
          - 6-digit code format validation.
          - Twilio verification check status ('approved' vs 'pending'/'canceled').
          - Handles expired, invalid, and rate-limited attempts.
        """
        normalized_number = normalize_indian_mobile(mobile)
        cleaned_code = code.strip()

        if not cleaned_code or not cleaned_code.isdigit() or len(cleaned_code) != 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="OTP code must be a 6-digit number."
            )

        self._ensure_configured()

        try:
            logger.info(f"Checking Twilio Verify code for {normalized_number}")
            verification_check = self.client.verify.v2.services(
                self.verify_service_sid
            ).verification_checks.create(
                to=normalized_number,
                code=cleaned_code
            )

            # Twilio Verify returns status="approved" when the code matches
            if verification_check.status == "approved":
                return {
                    "success": True,
                    "message": "OTP verified successfully.",
                    "status": verification_check.status,
                    "to": normalized_number
                }
            else:
                # If status is "pending" or not "approved", code is incorrect
                logger.warning(
                    f"Invalid OTP code provided for {normalized_number}, status: {verification_check.status}"
                )
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid OTP code. Please check the code and try again."
                )

        except HTTPException:
            raise
        except Exception as e:
            return self._handle_twilio_error(e, context="verify", number=normalized_number)

    def _handle_twilio_error(self, exc: Exception, context: str, number: str) -> None:
        """
        Maps Twilio exceptions to user-friendly HTTP exceptions with precise status codes.
        Ensures credentials and sensitive provider internals are never leaked.
        """
        from twilio.base.exceptions import TwilioRestException

        if isinstance(exc, TwilioRestException):
            code = exc.code
            status_code = exc.status
            msg = exc.msg or "Twilio error"
            logger.error(f"Twilio error during {context} for {number} [Code: {code}, Status: {status_code}]: {msg}")

            # 1. Rate Limiting:
            # 60202: Max verification check attempts reached
            # 60203: Max send attempts reached
            # 60212: Too many concurrent requests for mobile number
            # 429: Too Many Requests
            if code in (60202, 60203, 60212) or status_code == 429:
                if code == 60202:
                    detail = "Maximum verification attempts reached for this code. Please request a new OTP."
                elif code == 60203:
                    detail = "Too many OTP requests for this number. Please wait a few minutes before trying again."
                else:
                    detail = "Too many requests. Please slow down and try again shortly."
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=detail
                )

            # 2. Expired or Not Found OTP:
            # 20404: The requested resource was not found (verification expired or never requested)
            if code == 20404:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="OTP has expired or was not requested. Please request a new OTP."
                )

            # 3. Invalid phone number parameter / formatting:
            # 60200: Invalid parameter
            # 21211: Invalid 'To' Phone Number
            # 21614: 'To' number is not a valid mobile number
            if code in (60200, 21211, 21614):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="The provided mobile number is not eligible for SMS verification."
                )

            # 4. Authentication / Permission errors with Twilio credentials
            if status_code in (401, 403):
                logger.error("Twilio authentication failed. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.")
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Twilio service authentication failed. Please verify provider credentials."
                )

            # 5. General Twilio Verify Provider Error
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=f"Twilio Verify provider error: {msg}"
            )

        # Non-Twilio unexpected exception
        logger.error(f"Unexpected error in OTP service ({context}) for {number}: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while processing your OTP request."
        )


# Singleton instance for dependency injection
otp_service = TwilioVerifyService()
