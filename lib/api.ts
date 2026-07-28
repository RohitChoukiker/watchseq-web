const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
const REFRESH_KEY = "watchseq_refresh_token";
export const RATE_LIMIT_MESSAGE = "You're doing that a bit too fast — try again in a few minutes";

let accessToken: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function setAccessToken(token: string | null) { accessToken = token; }
export function getAccessToken() { return accessToken; }
export function getRefreshToken() {
  return typeof window === "undefined" ? null : window.localStorage.getItem(REFRESH_KEY);
}
export function setRefreshToken(token: string | null) {
  if (typeof window === "undefined") return;
  // MVP only: migrate refresh tokens to backend-set httpOnly cookies before processing meaningful payment volume.
  if (token) window.localStorage.setItem(REFRESH_KEY, token);
  else window.localStorage.removeItem(REFRESH_KEY);
}

function tokenFrom(data: Record<string, unknown>, kind: "access" | "refresh") {
  return (data[`${kind}_token`] || data[kind] || null) as string | null;
}

export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) throw new Error("Session expired");
      const data = await response.json();
      const token = tokenFrom(data, "access");
      const rotatedRefresh = tokenFrom(data, "refresh");
      setAccessToken(token);
      if (rotatedRefresh) setRefreshToken(rotatedRefresh);
      return token;
    } catch {
      setAccessToken(null);
      setRefreshToken(null);
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 401 && retry) {
    const token = await refreshAccessToken();
    if (token) return apiFetch<T>(path, init, false);
    if (typeof window !== "undefined" && window.location.pathname.startsWith("/dashboard")) {
      window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
  }
  if (!response.ok) {
    throw await apiError(response);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function publicApiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!response.ok) throw await apiError(response);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function loginRequest(email: string, password: string) {
  return publicApiFetch<Record<string, unknown>>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function signupRequest(email: string, password: string) {
  return publicApiFetch<Record<string, unknown>>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

async function apiError(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status})`;
  try {
    const body = await response.json() as {
      detail?: string | { message?: string; error_message?: string };
      message?: string;
      error_message?: string;
    };
    if (typeof body.detail === "string") message = body.detail;
    else if (body.detail && typeof body.detail === "object") {
      message = body.detail.error_message || body.detail.message || message;
    } else {
      message = body.error_message || body.message || message;
    }
  } catch {
    // Preserve the status-based fallback when the response is not JSON.
  }
  if (response.status === 429) message = RATE_LIMIT_MESSAGE;
  return new ApiError(response.status, message);
}

export { API_URL, tokenFrom };
