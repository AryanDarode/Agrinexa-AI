import React, { useState, useRef, useEffect } from "react";
import AgrinexaLogo from "./components/common/AgrinexaLogo.jsx";
import { apiFetch } from "./utils/apiConfig";
import { parseIndianMobile, isValidIndianMobile } from "./utils/phoneUtils";
import { getTranslation } from "./translations";

const LOGIN_STRINGS = {
  en: {
    brandName: "Agrinexa",
    tagline: "Smart Farming. Better Future.",
    enterMobile: "Enter Mobile Number",
    enterMobileDesc: "We'll send a 6-digit OTP to verify your number.",
    placeholder: "Enter 10-digit mobile number",
    hint: "Numbers starting with 6, 7, 8, or 9 only",
    sendOtp: "Send OTP →",
    sendingOtp: "Sending OTP...",
    verifyTitle: "Verify OTP",
    verifyDesc: "Enter the 6-digit code sent to",
    resend: "Resend OTP",
    resendIn: "Resend in",
    changeNum: "Change number",
    verifyBtn: "Verify & Continue →",
    verifying: "Verifying...",
    invalidMobile: "Please enter a valid 10-digit Indian mobile number.",
    enter6Digits: "Please enter all 6 digits of the OTP.",
    incorrectOtp: "Incorrect OTP. Please check and try again.",
    demoBadge: "Demo Mode Active",
    autoFill: "Auto-fill 123456",
    smsSentTo: "Verification code sent via SMS to",
  },
  mr: {
    brandName: "अॅग्रीनेक्सा",
    tagline: "स्मार्ट शेती. समृद्ध भविष्य.",
    enterMobile: "मोबाईल नंबर प्रविष्ट करा",
    enterMobileDesc: "तुमचा नंबर पडताळण्यासाठी आम्ही ६-अंकी OTP पाठवू.",
    placeholder: "१० अंकी मोबाईल नंबर लिहा",
    hint: "६, ७, ८ किंवा ९ ने सुरू होणारे नंबर",
    sendOtp: "OTP पाठवा →",
    sendingOtp: "OTP पाठवत आहे...",
    verifyTitle: "OTP पडताळा",
    verifyDesc: "पुढील नंबरवर पाठवलेला कोड प्रविष्ट करा:",
    resend: "पुन्हा OTP पाठवा",
    resendIn: "पुन्हा पाठवा",
    changeNum: "नंबर बदला",
    verifyBtn: "पडताळणी करा आणि पुढे जा →",
    verifying: "पडताळणी होत आहे...",
    invalidMobile: "कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा.",
    enter6Digits: "कृपया OTP चे सर्व ६ अंक प्रविष्ट करा.",
    incorrectOtp: "चुकीचा OTP. कृपया तपासून पुन्हा प्रयत्न करा.",
    demoBadge: "डेमो मोड सक्रिय",
    autoFill: "123456 आपोआप भरा",
    smsSentTo: "SMS द्वारे पाठवलेला पडताळणी कोड:",
  },
  hi: {
    brandName: "एग्रीनेक्सा",
    tagline: "स्मार्ट खेती. बेहतर भविष्य.",
    enterMobile: "मोबाइल नंबर दर्ज करें",
    enterMobileDesc: "आपके नंबर के सत्यापन के लिए हम 6-अंकों का OTP भेजेंगे।",
    placeholder: "10 अंकों का मोबाइल नंबर लिखें",
    hint: "6, 7, 8 या 9 से शुरू होने वाले नंबर",
    sendOtp: "OTP भेजें →",
    sendingOtp: "OTP भेजा जा रहा है...",
    verifyTitle: "OTP सत्यापित करें",
    verifyDesc: "निम्नलिखित नंबर पर भेजा गया कोड दर्ज करें:",
    resend: "पुनः OTP भेजें",
    resendIn: "पुनः भेजें",
    changeNum: "नंबर बदलें",
    verifyBtn: "सत्यापित करें और आगे बढ़ें →",
    verifying: "सत्यापन हो रहा है...",
    invalidMobile: "कृपया वैध 10 अंकों का मोबाइल नंबर दर्ज करें।",
    enter6Digits: "कृपया OTP के सभी 6 अंक दर्ज करें।",
    incorrectOtp: "गलत OTP. कृपया पुनः प्रयास करें।",
    demoBadge: "डेमो मोड सक्रिय",
    autoFill: "123456 स्वतः भरें",
    smsSentTo: "SMS द्वारा भेजा गया सत्यापन कोड:",
  },
};

// ============================================================
// MOBILE LOGIN SCREEN
// Farmer enters 10-digit Indian mobile number
// ============================================================
export default function MobileLogin({ onVerified }) {
  const [loginLang, setLoginLang] = useState(
    () => localStorage.getItem("agrinexa_language") || "en"
  );
  const strings = LOGIN_STRINGS[loginLang] || LOGIN_STRINGS.en;

  const [step, setStep] = useState("mobile"); // "mobile" | "otp"
  const [mobile, setMobile] = useState(() => {
    const pending = sessionStorage.getItem("agrinexa_pending_mobile");
    if (pending) {
      sessionStorage.removeItem("agrinexa_pending_mobile");
      return pending;
    }
    return "";
  });
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [errorMsg, setErrorMsg] = useState("");
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoOtp, setDemoOtp] = useState("");
  const [smsStatus, setSmsStatus] = useState(null);

  const otpRefs = useRef([]);
  const cooldownRef = useRef(null);

  const handleLangChange = (newLang) => {
    setLoginLang(newLang);
    localStorage.setItem("agrinexa_language", newLang);
  };

  const startCooldown = () => {
    setResendCooldown(30);
    clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => clearInterval(cooldownRef.current);
  }, []);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    const parsed = parseIndianMobile(mobile);
    if (!parsed.isValid) {
      setErrorMsg(strings.invalidMobile);
      return;
    }

    const cleanMobile = parsed.national10;

    try {
      setLoadingOtp(true);

      const res = await apiFetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: cleanMobile }),
      });

      if (res.ok) {
        const data = await res.json();
        const demoActive = Boolean(data.is_demo || data.demo_otp);
        setIsDemoMode(demoActive);
        setDemoOtp(data.demo_otp || (demoActive ? "123456" : ""));
        setSmsStatus(demoActive ? "Demo Mode" : (data.status || "SMS Sent"));

        // Store mobile for session
        sessionStorage.setItem("agrinexa_pending_mobile", cleanMobile);

        setStep("otp");
        setOtp(["", "", "", "", "", ""]);
        startCooldown();
        setTimeout(() => otpRefs.current[0]?.focus(), 120);
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Server failed to send OTP. Please try again.");
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not send OTP. Please check your connection.");
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleOtpChange = (value, index) => {
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const updated = [...otp];
      updated[index] = "";
      setOtp(updated);
      return;
    }

    const updated = [...otp];
    // If user pasted or multi-typed into input
    if (cleaned.length > 1) {
      const chars = cleaned.split("");
      chars.forEach((c, i) => {
        if (index + i < 6) {
          updated[index + i] = c;
        }
      });
      setOtp(updated);
      setErrorMsg("");
      const nextIdx = Math.min(index + chars.length, 5);
      otpRefs.current[nextIdx]?.focus();

      if (updated.every((d) => d && d.length === 1) && updated.join("").length === 6) {
        setTimeout(() => handleVerifyOtp(updated.join("")), 100);
      }
      return;
    }

    updated[index] = cleaned;
    setOtp(updated);
    setErrorMsg("");

    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all 6 filled
    if (updated.every((d) => d && d.length === 1) && updated.join("").length === 6) {
      setTimeout(() => handleVerifyOtp(updated.join("")), 100);
    }
  };

  const handleOtpPaste = (e, index) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    const startIdx = pasted.length >= 6 ? 0 : index;
    const updated = [...otp];
    const chars = pasted.slice(0, 6 - startIdx).split("");
    chars.forEach((c, i) => {
      if (startIdx + i < 6) {
        updated[startIdx + i] = c;
      }
    });

    setOtp(updated);
    setErrorMsg("");
    const nextIdx = Math.min(startIdx + chars.length, 5);
    otpRefs.current[nextIdx]?.focus();

    if (updated.every((d) => d && d.length === 1) && updated.join("").length === 6) {
      setTimeout(() => handleVerifyOtp(updated.join("")), 100);
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        e.preventDefault();
        const updated = [...otp];
        updated[index - 1] = "";
        setOtp(updated);
        otpRefs.current[index - 1]?.focus();
      } else if (otp[index]) {
        e.preventDefault();
        const updated = [...otp];
        updated[index] = "";
        setOtp(updated);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleQuickFill = () => {
    const code = demoOtp || "123456";
    const digits = code.split("");
    setOtp(digits);
    setErrorMsg("");
    otpRefs.current[5]?.focus();
    setTimeout(() => handleVerifyOtp(code), 120);
  };

  const handleVerifyOtp = async (rawOtp) => {
    const enteredOtp = rawOtp || otp.join("");
    setErrorMsg("");

    if (enteredOtp.length < 6) {
      setErrorMsg(strings.enter6Digits);
      return;
    }

    try {
      setVerifying(true);
      const cleanMobile = sessionStorage.getItem("agrinexa_pending_mobile") || mobile.trim();

      const res = await apiFetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: cleanMobile, otp: enteredOtp }),
      });

      if (res.ok) {
        const authData = await res.json();
        sessionStorage.removeItem("agrinexa_pending_mobile");
        onVerified({
          mobile: authData?.mobile || cleanMobile,
          accountExists: Boolean(authData?.account_exists),
          isProfileComplete: Boolean(authData?.is_profile_complete),
          farmer: authData?.farmer || null,
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || strings.incorrectOtp);
      }
    } catch (err) {
      setErrorMsg(err.message || strings.incorrectOtp);
      otpRefs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = () => {
    if (resendCooldown > 0) return;
    setOtp(["", "", "", "", "", ""]);
    setErrorMsg("");
    handleSendOtp();
  };

  const handleChangeMobile = () => {
    clearInterval(cooldownRef.current);
    setResendCooldown(0);
    setStep("mobile");
    setOtp(["", "", "", "", "", ""]);
    setErrorMsg("");
  };

  const isOtpComplete = otp.every((d) => d && d.trim().length === 1) && otp.join("").length === 6;

  return (
    <div className="auth-page">
      <div className="auth-bg-art" aria-hidden="true">
        <div className="auth-bg-circle auth-bg-circle-1" />
        <div className="auth-bg-circle auth-bg-circle-2" />
        <div className="auth-bg-grain" />
      </div>

      <div className="auth-card-wrapper">
        <div className="auth-card">
          {/* ── Top: Brand + Language Selector ── */}
          <div className="auth-card-top">
            <div className="auth-brand-block">
              <AgrinexaLogo height={56} alt={getTranslation(loginLang, "brandName")} />
              <div>
                <h1 className="auth-brand-name">{getTranslation(loginLang, "brandName")}</h1>
                <p className="auth-brand-tagline">{getTranslation(loginLang, "tagline")}</p>
              </div>
            </div>
            <div className="auth-lang-switch">
              {[
                { code: "mr", label: "मराठी" },
                { code: "hi", label: "हिन्दी" },
                { code: "en", label: "EN" },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`auth-lang-btn ${loginLang === l.code ? "active" : ""}`}
                  onClick={() => handleLangChange(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="auth-card-divider" />

          {step === "mobile" ? (
            <>
              {/* ── Mobile Entry Step ── */}
              <div className="auth-step-header">
                <div className="auth-step-icon-wrap">📱</div>
                <h2 className="auth-step-title">{strings.enterMobile}</h2>
                <p className="auth-step-desc">{strings.enterMobileDesc}</p>
              </div>

              <form onSubmit={handleSendOtp} className="auth-form">
                {errorMsg && (
                  <div className="auth-error-banner" role="alert">
                    <span>⚠️ {errorMsg}</span>
                  </div>
                )}

                <div className="mobile-input-group">
                  <div className="mobile-country-prefix">
                    <span className="country-flag">🇮🇳</span>
                    <span className="country-code">+91</span>
                  </div>
                  <input
                    id="mobile-input"
                    type="tel"
                    className="mobile-number-input"
                    placeholder={strings.placeholder}
                    value={mobile}
                    maxLength={16}
                    inputMode="tel"
                    autoComplete="tel"
                    autoFocus
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^\d+\s-]/g, "");
                      setMobile(val);
                      setErrorMsg("");
                    }}
                    required
                  />
                </div>

                <div className="mobile-input-hint">{strings.hint}</div>

                <button
                  type="submit"
                  className="auth-primary-btn"
                  disabled={loadingOtp || !isValidIndianMobile(mobile)}
                >
                  {loadingOtp ? (
                    <span className="auth-btn-loader">
                      <span className="auth-spinner" />
                      {strings.sendingOtp}
                    </span>
                  ) : (
                    strings.sendOtp
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              {/* ── OTP Verification Step ── */}
              <div className="auth-step-header">
                <div className="auth-step-icon-wrap">🔐</div>
                <h2 className="auth-step-title">{strings.verifyTitle}</h2>
                <p className="auth-step-desc">
                  {strings.verifyDesc} <strong>+91 {mobile}</strong>
                </p>
              </div>

              <div className="auth-form">
                {errorMsg && (
                  <div className="auth-error-banner" role="alert">
                    <span>⚠️ {errorMsg}</span>
                  </div>
                )}

                {/* Demo Mode Banner (only when demo mode active) */}
                {isDemoMode && (
                  <div className="auth-debug-otp-banner" role="status" aria-live="polite">
                    <span>
                      🧪 <strong>{strings.demoBadge}:</strong> OTP{" "}
                      <strong className="demo-otp-number">{demoOtp || "123456"}</strong>
                    </span>
                    <button
                      type="button"
                      className="auth-autofill-btn"
                      onClick={handleQuickFill}
                    >
                      {strings.autoFill}
                    </button>
                  </div>
                )}

                {/* Real SMS Mode Status (when real SMS is active) */}
                {!isDemoMode && (
                  <div className="auth-sms-notice-banner" role="status">
                    <span>📲 {strings.smsSentTo} <strong>+91 {mobile}</strong></span>
                  </div>
                )}

                {/* 6-Box OTP Input */}
                <div className="otp-boxes-row" role="group" aria-label="Enter 6-digit OTP">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (otpRefs.current[i] = el)}
                      type="text"
                      className={`otp-box ${digit ? "filled" : ""} ${errorMsg ? "error" : ""}`}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, i)}
                      onPaste={(e) => handleOtpPaste(e, i)}
                      onKeyDown={(e) => handleOtpKeyDown(e, i)}
                      onFocus={(e) => e.target.select()}
                      aria-label={`OTP digit ${i + 1}`}
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className="auth-primary-btn"
                  onClick={() => handleVerifyOtp()}
                  disabled={verifying || !isOtpComplete}
                >
                  {verifying ? (
                    <span className="auth-btn-loader">
                      <span className="auth-spinner" />
                      {strings.verifying}
                    </span>
                  ) : (
                    strings.verifyBtn
                  )}
                </button>

                {/* Resend + Change Number */}
                <div className="auth-secondary-actions">
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={handleResend}
                    disabled={resendCooldown > 0 || loadingOtp}
                  >
                    {resendCooldown > 0
                      ? `${strings.resendIn} ${resendCooldown}s`
                      : strings.resend}
                  </button>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={handleChangeMobile}
                  >
                    {strings.changeNum}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
