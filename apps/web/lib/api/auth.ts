import { AuthTokens, CurrentUser, LoginPayload, LoginResponse } from "@/lib/types";
import { apiFetch } from "@/lib/api/api-fetch";
import { setTokens, getRefreshToken, clearTokens } from "@/lib/api/token-storage";

export async function login(payload: LoginPayload): Promise<CurrentUser> {
  const response = await apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true, // logging in has no access token yet — don't attach one
  });
  setTokens({ accessToken: response.data.accessToken, refreshToken: response.data.refreshToken });
  return response.data.user;
}

export async function refreshSession(): Promise<AuthTokens | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await apiFetch<AuthTokens>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
      skipAuth: true,
    });
    setTokens(response.data);
    return response.data;
  } catch {
    clearTokens();
    return null;
  }
}

export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) {
      await apiFetch("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });
    }
  } finally {
    // Clear local state regardless of whether the backend call succeeded —
    // a failed logout request shouldn't leave the user stuck logged in on
    // this device.
    clearTokens();
  }
}
