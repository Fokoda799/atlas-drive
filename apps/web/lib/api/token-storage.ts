import { AuthTokens } from "@/lib/types";

const ACCESS_TOKEN_KEY = "atlas_drive_access_token";
const REFRESH_TOKEN_KEY = "atlas_drive_refresh_token";

// Access token is kept in memory only — never written to localStorage.
// It's short-lived by design, and keeping it out of persistent storage
// limits what an XSS payload could exfiltrate to "whatever's live in this
// tab right now" rather than every session ever issued.
let inMemoryAccessToken: string | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

// Refresh token persists across reloads (localStorage) so the user isn't
// logged out on every tab refresh — this is the piece to swap for an
// httpOnly cookie if that's how the real backend integration works.
export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(tokens: AuthTokens): void {
  setAccessToken(tokens.accessToken);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}

export function clearTokens(): void {
  setAccessToken(null);
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}
