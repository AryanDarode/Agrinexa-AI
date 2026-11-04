/**
 * AgriNexa — Shared Indian Mobile Number Normalization & Validation Utility
 *
 * Requirements:
 * 1. Supports Indian mobile numbers entered as:
 *    - 10 digits: "9876543210"
 *    - "+91" followed by 10 digits: "+919876543210", "+91 98765 43210"
 *    - "91" followed by 10 digits: "919876543210"
 *    - Leading zero with 10 digits: "09876543210"
 * 2. Normalizes consistently before validation, account lookup, OTP verification, and storage.
 * 3. Validates that national number contains exactly 10 digits starting with 6, 7, 8, or 9.
 * 4. Never removes non-91 country codes blindly or accepts arbitrary invalid numbers.
 */

export function parseIndianMobile(input) {
  if (!input || typeof input !== "string") {
    return {
      isValid: false,
      reason: "empty",
      national10: "",
      e164: "",
      raw: ""
    };
  }

  const raw = input.trim();
  if (!raw) {
    return {
      isValid: false,
      reason: "empty",
      national10: "",
      e164: "",
      raw
    };
  }

  // Strip formatting whitespace, hyphens, parentheses, and dots
  const stripped = raw.replace(/[\s\-\(\)\.]/g, "");

  let national = "";

  if (stripped.startsWith("+91")) {
    national = stripped.slice(3);
  } else if (stripped.startsWith("+")) {
    // Foreign country code - do not strip or assume Indian
    return {
      isValid: false,
      reason: "invalid_country_code",
      national10: "",
      e164: "",
      raw
    };
  } else if (stripped.startsWith("91") && stripped.length === 12) {
    national = stripped.slice(2);
  } else if (stripped.startsWith("0") && stripped.length === 11) {
    national = stripped.slice(1);
  } else if (stripped.length === 10) {
    national = stripped;
  } else {
    return {
      isValid: false,
      reason: "invalid_length",
      national10: "",
      e164: "",
      raw
    };
  }

  // National portion must be exactly 10 numeric digits
  if (!/^\d{10}$/.test(national)) {
    return {
      isValid: false,
      reason: "invalid_format",
      national10: "",
      e164: "",
      raw
    };
  }

  // Indian mobile numbers must start with 6, 7, 8, or 9
  if (!/^[6-9]/.test(national)) {
    return {
      isValid: false,
      reason: "invalid_prefix",
      national10: "",
      e164: "",
      raw
    };
  }

  return {
    isValid: true,
    reason: null,
    national10: national,
    e164: `+91${national}`,
    formatted: `+91 ${national.slice(0, 5)} ${national.slice(5)}`,
    raw
  };
}

export function isValidIndianMobile(input) {
  return parseIndianMobile(input).isValid;
}

export function normalizeToE164(input) {
  const parsed = parseIndianMobile(input);
  return parsed.isValid ? parsed.e164 : null;
}

export function normalizeToNational10(input) {
  const parsed = parseIndianMobile(input);
  return parsed.isValid ? parsed.national10 : null;
}

export function areMobilesEqual(mobileA, mobileB) {
  const parsedA = parseIndianMobile(mobileA);
  const parsedB = parseIndianMobile(mobileB);
  if (!parsedA.isValid || !parsedB.isValid) return false;
  return parsedA.national10 === parsedB.national10;
}
