import { ApiResponse } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

class ApiClientError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
  }
}

async function parseApiError(response: Response): Promise<ApiClientError> {
  try {
    const payload: { error?: { code?: string; message?: string } } = await response.json();
    const code = payload?.error?.code;
    const message = payload?.error?.message ?? `API request failed: ${response.status}`;
    return new ApiClientError(message, code);
  } catch {
    return new ApiClientError(`API request failed: ${response.status}`);
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as ApiResponse<T> | { success: false; error?: { code?: string; message?: string } };

  if (!result || typeof result !== "object" || !("success" in result) || result.success === false) {
    const code = typeof result === "object" && result && "error" in result ? result.error?.code : undefined;
    const message = typeof result === "object" && result && "error" in result ? result.error?.message : "API request failed";
    throw new ApiClientError(message ?? "API request failed", code);
  }

  return result;
}

export async function apiCreate<T>(
  endpoint: string,
  body: object,
  options?: RequestInit,
) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    body: JSON.stringify(body),
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  const result = (await response.json()) as ApiResponse<T> | { success: false; error?: { code?: string; message?: string } };

  if (!result || typeof result !== "object" || !("success" in result) || result.success === false) {
    const code = typeof result === "object" && result && "error" in result ? result.error?.code : undefined;
    const message = typeof result === "object" && result && "error" in result ? result.error?.message : "API request failed";
    throw new ApiClientError(message ?? "API request failed", code);
  }

  return result;
}
