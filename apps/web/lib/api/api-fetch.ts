import { ApiResponse, ApiErrorResponse } from "@/lib/types";
import { getAccessToken, clearTokens } from "@/lib/api/token-storage";
import { refreshSession } from "@/lib/api/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

export class ApiError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(status: number, payload: ApiErrorResponse["error"]) {
    super(payload.message);
    this.code = payload.code;
    this.status = status;
    this.details = payload.details;
  }
}

interface ApiFetchOptions extends RequestInit {
  skipAuth?: boolean;
}

let refreshPromise: Promise<boolean> | null = null;

// If several requests 401 at the same moment (e.g. a page firing multiple
// fetches in parallel), we want exactly one refresh call, not one per
// request — every caller awaits the same in-flight promise instead.
async function refreshOnce(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = refreshSession()
      .then((tokens) => tokens !== null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<ApiResponse<T>> {
  const { skipAuth = false, headers, ...rest } = options;

  async function doFetch(): Promise<Response> {
    const accessToken = getAccessToken();

    console.log("TOKEN:", getAccessToken());

    return fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(skipAuth || !accessToken
          ? {}
          : { Authorization: `Bearer ${accessToken}` }),
        ...headers,
      },
    });
  }

  let response = await doFetch();

  if (response.status === 401 && !skipAuth) {
    const refreshed = await refreshOnce();
    if (refreshed) {
      response = await doFetch(); // retry once with the new access token
    } else {
      clearTokens();
      if (typeof window !== "undefined") {
        window.location.href = "/admin-panel/login";
      }
      throw new ApiError(401, { code: "SESSION_EXPIRED", message: "Your session has expired." });
    }
  }

  const body = await response.json().catch(() => null);

  if (!response.ok || !body?.success) {
    const errorPayload = body?.error ?? { code: "UNKNOWN_ERROR", message: "Something went wrong." };
    throw new ApiError(response.status, errorPayload);
  }

  return body as ApiResponse<T>;
}
