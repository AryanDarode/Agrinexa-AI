/**
 * AgriNexa — API Configuration & Resilient Network Client
 * Automatically connects to backend across dynamic ports (8080, 8000, 8001),
 * with auto-probing fallback to prevent "Failed to fetch" errors.
 */

// Candidate backend ports to try in local development
const CANDIDATE_PORTS = [8080, 8000, 8001];

// Default fallback host
const DEFAULT_HOST = typeof window !== "undefined" && window.location.hostname
  ? window.location.hostname
  : "127.0.0.1";

// Read from env or session cache if previously resolved
let activeBaseUrl = (() => {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    const cached = window.sessionStorage?.getItem("agrinexa_api_base_url");
    if (cached) return cached;
  }
  // Default to 8080 since uvicorn is currently running on 8080
  return `http://${DEFAULT_HOST}:8080`;
})();

/**
 * Returns the currently active backend base URL
 */
export function getApiBaseUrl() {
  return activeBaseUrl;
}

/**
 * Constructs a full URL given an API path
 * e.g. getApiUrl('/api/districts/search?q=Pune') -> 'http://127.0.0.1:8080/api/districts/search?q=Pune'
 */
export function getApiUrl(path) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${activeBaseUrl}${cleanPath}`;
}

/**
 * Probes candidate ports to detect which port the AgriNexa backend is active on.
 */
export async function detectActiveBackend() {
  for (const port of CANDIDATE_PORTS) {
    const candidate = `http://${DEFAULT_HOST}:${port}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${candidate}/`, {
        method: "GET",
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        activeBaseUrl = candidate;
        if (typeof window !== "undefined") {
          window.sessionStorage?.setItem("agrinexa_api_base_url", candidate);
        }
        return candidate;
      }
    } catch {
      // Continue to next port
    }
  }
  return activeBaseUrl;
}

// Background auto-detection on client startup
if (typeof window !== "undefined") {
  detectActiveBackend().catch(() => {});
}

/**
 * Smart fetch wrapper with automatic port-fallback retry.
 * If fetching from the primary active port fails with a network error,
 * it swiftly tests alternative ports (8080, 8000, 8001) and completes the request.
 */
export async function apiFetch(path, options = {}) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const initialUrl = `${activeBaseUrl}${cleanPath}`;

  try {
    const res = await fetch(initialUrl, options);
    return res;
  } catch (initialErr) {
    // If it's a network error (e.g. "Failed to fetch"), attempt fallback ports
    for (const port of CANDIDATE_PORTS) {
      const candidateBase = `http://${DEFAULT_HOST}:${port}`;
      if (candidateBase === activeBaseUrl) continue;

      try {
        const fallbackUrl = `${candidateBase}${cleanPath}`;
        const res = await fetch(fallbackUrl, options);
        if (res.ok || res.status < 500) {
          activeBaseUrl = candidateBase;
          if (typeof window !== "undefined") {
            window.sessionStorage?.setItem("agrinexa_api_base_url", candidateBase);
          }
          return res;
        }
      } catch {
        // Continue trying other candidates
      }
    }

    // If all candidates failed, rethrow original error
    throw initialErr;
  }
}

export default {
  getApiBaseUrl,
  getApiUrl,
  apiFetch,
  detectActiveBackend,
};
