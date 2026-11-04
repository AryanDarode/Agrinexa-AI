import unittest
from unittest.mock import MagicMock, patch
from fastapi import HTTPException
from twilio.base.exceptions import TwilioRestException

from twilio_service import normalize_indian_mobile, TwilioVerifyService


class TestIndianMobileNormalization(unittest.TestCase):
    def test_standard_10_digit(self):
        self.assertEqual(normalize_indian_mobile("9876543210"), "+919876543210")
        self.assertEqual(normalize_indian_mobile("7123456789"), "+917123456789")
        self.assertEqual(normalize_indian_mobile("6123456789"), "+916123456789")
        self.assertEqual(normalize_indian_mobile("8123456789"), "+918123456789")

    def test_with_leading_zero(self):
        self.assertEqual(normalize_indian_mobile("09876543210"), "+919876543210")

    def test_with_91_prefix(self):
        self.assertEqual(normalize_indian_mobile("919876543210"), "+919876543210")

    def test_with_plus_91_prefix(self):
        self.assertEqual(normalize_indian_mobile("+919876543210"), "+919876543210")

    def test_with_formatting_spaces_and_hyphens(self):
        self.assertEqual(normalize_indian_mobile("+91 98765 43210"), "+919876543210")
        self.assertEqual(normalize_indian_mobile("98765-43210"), "+919876543210")
        self.assertEqual(normalize_indian_mobile("+91 (98765) 43210"), "+919876543210")

    def test_invalid_lengths(self):
        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("98765")
        self.assertEqual(ctx.exception.status_code, 400)

        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("9876543210999")
        self.assertEqual(ctx.exception.status_code, 400)

    def test_invalid_starting_digit(self):
        # Indian mobile numbers start with 6, 7, 8, or 9
        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("1234567890")
        self.assertEqual(ctx.exception.status_code, 400)

        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("5234567890")
        self.assertEqual(ctx.exception.status_code, 400)

    def test_empty_or_non_digit(self):
        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("")
        self.assertEqual(ctx.exception.status_code, 400)

        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("abcdefghij")
        self.assertEqual(ctx.exception.status_code, 400)

    def test_foreign_country_codes(self):
        # Must reject non-Indian country codes
        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("+17894561231")
        self.assertEqual(ctx.exception.status_code, 400)

        with self.assertRaises(HTTPException) as ctx:
            normalize_indian_mobile("+447894561231")
        self.assertEqual(ctx.exception.status_code, 400)


class TestTwilioVerifyService(unittest.TestCase):
    def setUp(self):
        self.service = TwilioVerifyService(
            account_sid="ACmock_sid",
            auth_token="mock_auth_token",
            verify_service_sid="VA_mock_verify_sid",
            demo_mode=False
        )
        self.mock_client = MagicMock()
        self.service._client = self.mock_client

    def test_missing_credentials_raise_503(self):
        unconfigured_service = TwilioVerifyService(
            account_sid="",
            auth_token="",
            verify_service_sid="",
            demo_mode=False
        )
        with self.assertRaises(HTTPException) as ctx:
            unconfigured_service.send_otp("9876543210")
        self.assertEqual(ctx.exception.status_code, 503)

    def test_send_otp_success(self):
        mock_verif = MagicMock()
        mock_verif.status = "pending"
        self.mock_client.verify.v2.services.return_value.verifications.create.return_value = mock_verif

        response = self.service.send_otp("9876543210")
        self.assertTrue(response["success"])
        self.assertEqual(response["to"], "+919876543210")
        self.assertEqual(response["status"], "pending")

        # Verify client called with normalized phone and sms channel
        self.mock_client.verify.v2.services.return_value.verifications.create.assert_called_once_with(
            to="+919876543210",
            channel="sms"
        )

    def test_verify_otp_success(self):
        mock_check = MagicMock()
        mock_check.status = "approved"
        self.mock_client.verify.v2.services.return_value.verification_checks.create.return_value = mock_check

        response = self.service.verify_otp("9876543210", "123456")
        self.assertTrue(response["success"])
        self.assertEqual(response["to"], "+919876543210")
        self.assertEqual(response["status"], "approved")

    def test_verify_otp_invalid_code(self):
        mock_check = MagicMock()
        mock_check.status = "pending"  # status is pending if wrong OTP
        self.mock_client.verify.v2.services.return_value.verification_checks.create.return_value = mock_check

        with self.assertRaises(HTTPException) as ctx:
            self.service.verify_otp("9876543210", "999999")
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("Invalid OTP code", ctx.exception.detail)

    def test_verify_otp_invalid_format(self):
        with self.assertRaises(HTTPException) as ctx:
            self.service.verify_otp("9876543210", "123")  # less than 6 digits
        self.assertEqual(ctx.exception.status_code, 400)

        with self.assertRaises(HTTPException) as ctx:
            self.service.verify_otp("9876543210", "abcdef")  # non-digit
        self.assertEqual(ctx.exception.status_code, 400)

    def test_expired_otp_handling(self):
        # Twilio error code 20404 represents resource not found / verification expired
        error = TwilioRestException(
            status=404,
            uri="/v2/Services/VA123/VerificationCheck",
            msg="The requested resource /Services/VA123/VerificationCheck was not found",
            code=20404
        )
        self.mock_client.verify.v2.services.return_value.verification_checks.create.side_effect = error

        with self.assertRaises(HTTPException) as ctx:
            self.service.verify_otp("9876543210", "123456")
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("expired", ctx.exception.detail.lower())

    def test_rate_limit_send_handling(self):
        # Twilio error code 60203: Max send attempts reached
        error = TwilioRestException(
            status=429,
            uri="/v2/Services/VA123/Verifications",
            msg="Max send attempts reached",
            code=60203
        )
        self.mock_client.verify.v2.services.return_value.verifications.create.side_effect = error

        with self.assertRaises(HTTPException) as ctx:
            self.service.send_otp("9876543210")
        self.assertEqual(ctx.exception.status_code, 429)
        self.assertIn("Too many OTP requests", ctx.exception.detail)

    def test_rate_limit_check_attempts(self):
        # Twilio error code 60202: Max check attempts reached
        error = TwilioRestException(
            status=429,
            uri="/v2/Services/VA123/VerificationCheck",
            msg="Max check attempts reached",
            code=60202
        )
        self.mock_client.verify.v2.services.return_value.verification_checks.create.side_effect = error

        with self.assertRaises(HTTPException) as ctx:
            self.service.verify_otp("9876543210", "123456")
        self.assertEqual(ctx.exception.status_code, 429)
        self.assertIn("Maximum verification attempts reached", ctx.exception.detail)

    def test_provider_error_handling(self):
        # General provider error
        error = TwilioRestException(
            status=500,
            uri="/v2/Services/VA123/Verifications",
            msg="Twilio internal server error",
            code=50000
        )
        self.mock_client.verify.v2.services.return_value.verifications.create.side_effect = error

        with self.assertRaises(HTTPException) as ctx:
            self.service.send_otp("9876543210")
        self.assertEqual(ctx.exception.status_code, 502)
        self.assertIn("Twilio Verify provider error", ctx.exception.detail)


class TestDemoOtpService(unittest.TestCase):
    def setUp(self):
        self.demo_service = TwilioVerifyService(
            account_sid="",
            auth_token="",
            verify_service_sid="",
            demo_mode=True
        )

    def test_demo_send_otp_returns_test_otp(self):
        res = self.demo_service.send_otp("9876543210")
        self.assertTrue(res["success"])
        self.assertTrue(res["is_demo"])
        self.assertEqual(res["demo_otp"], "123456")
        self.assertEqual(res["to"], "+919876543210")

    def test_demo_verify_otp_valid_code(self):
        res = self.demo_service.verify_otp("9876543210", "123456")
        self.assertTrue(res["success"])
        self.assertEqual(res["status"], "approved")
        self.assertTrue(res["is_demo"])

    def test_demo_verify_otp_incorrect_code(self):
        with self.assertRaises(HTTPException) as ctx:
            self.demo_service.verify_otp("9876543210", "999999")
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("Invalid OTP code", ctx.exception.detail)

    def test_demo_verify_otp_incomplete_code(self):
        with self.assertRaises(HTTPException) as ctx:
            self.demo_service.verify_otp("9876543210", "12345")
        self.assertEqual(ctx.exception.status_code, 400)
        self.assertIn("6-digit", ctx.exception.detail)

    def test_production_environment_blocks_demo_mode(self):
        with patch.dict("os.environ", {"ENVIRONMENT": "production", "DEMO_MODE": "true"}):
            prod_service = TwilioVerifyService(
                account_sid="",
                auth_token="",
                verify_service_sid="",
                demo_mode=True
            )
            self.assertFalse(prod_service.is_demo_mode())
            with self.assertRaises(HTTPException) as ctx:
                prod_service.send_otp("9876543210")
            self.assertEqual(ctx.exception.status_code, 503)

    def test_production_environment_rejects_hardcoded_otp(self):
        with patch.dict("os.environ", {"ENVIRONMENT": "production"}):
            prod_service = TwilioVerifyService(
                account_sid="",
                auth_token="",
                verify_service_sid=""
            )
            with self.assertRaises(HTTPException) as ctx:
                prod_service.verify_otp("9876543210", "123456")
            self.assertEqual(ctx.exception.status_code, 503)


class TestFarmerAccountLookup(unittest.TestCase):
    def test_verify_otp_existing_registered_farmer(self):
        from fastapi.testclient import TestClient
        from main import app

        client = TestClient(app)
        # 8010268076 is registered farmer Aryan Darode
        res = client.post("/api/auth/verify-otp", json={
            "mobile": "8010268076",
            "otp": "123456"
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertTrue(data["account_exists"])
        self.assertTrue(data["is_profile_complete"])
        self.assertIsNotNone(data["farmer"])
        self.assertEqual(data["farmer"]["farmer_name"], "Aryan Darode")
        self.assertEqual(data["farmer"]["district"], "Pune")

    def test_verify_otp_unregistered_farmer(self):
        from fastapi.testclient import TestClient
        from main import app

        client = TestClient(app)
        # 6000000000 is unregistered
        res = client.post("/api/auth/verify-otp", json={
            "mobile": "6000000000",
            "otp": "123456"
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        self.assertFalse(data["account_exists"])
        self.assertFalse(data["is_profile_complete"])
        self.assertIsNone(data["farmer"])

    def test_get_farmer_by_mobile_endpoint(self):
        from fastapi.testclient import TestClient
        from main import app

        client = TestClient(app)
        res = client.get("/api/farmers/by-mobile/8010268076")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["account_exists"])
        self.assertEqual(data["farmer"]["farmer_name"], "Aryan Darode")

    def test_load_farmer_dashboard_and_crop_history(self):
        from fastapi.testclient import TestClient
        from main import app

        client = TestClient(app)
        # Farmer 23 (Aryan Darode) has 5 journeys
        res_journeys = client.get("/api/crop-journey/active?farmer_id=23&district=Pune")
        self.assertEqual(res_journeys.status_code, 200)
        journeys = res_journeys.json()
        self.assertIsInstance(journeys, list)
        self.assertTrue(len(journeys) > 0)

        # Farmer 2 (Aryan darode) has farm records
        res_records = client.get("/api/farmers/2/records")
        self.assertEqual(res_records.status_code, 200)
        records = res_records.json()
        self.assertIsInstance(records, list)

        # Farming history
        res_history = client.get("/api/farming-history/23")
        self.assertEqual(res_history.status_code, 200)

    def test_resend_otp_flow(self):
        from fastapi.testclient import TestClient
        from main import app

        client = TestClient(app)
        # Initial send
        res1 = client.post("/api/auth/send-otp", json={"mobile": "9876543210"})
        self.assertEqual(res1.status_code, 200)
        data1 = res1.json()
        self.assertTrue(data1["success"])
        self.assertEqual(data1["demo_otp"], "123456")

        # Resend
        res2 = client.post("/api/auth/send-otp", json={"mobile": "9876543210"})
        self.assertEqual(res2.status_code, 200)
        data2 = res2.json()
        self.assertTrue(data2["success"])
        self.assertEqual(data2["demo_otp"], "123456")

    def test_production_mode_disables_demo_verification(self):
        from fastapi.testclient import TestClient
        from main import app

        with patch.dict("os.environ", {"ENVIRONMENT": "production"}):
            client = TestClient(app)
            # When in production, demo mode is disabled, so sending OTP without Twilio credentials fails with 503
            res = client.post("/api/auth/send-otp", json={"mobile": "8010268076"})
            self.assertEqual(res.status_code, 503)


if __name__ == "__main__":
    unittest.main()

