import { apiFetch, ApiError } from "@/lib/api/api-fetch";
import { GetCarsParams, PublicCarDto, CarsResponse, CreateCarPayload, UpdateCarPayload, AvailabilityResult, AdminCarDto, BulkCreateCarsPayload, CarsFiltersOptions
} from "@/lib/types";

export async function getCars(searchParams: GetCarsParams = {}): Promise<CarsResponse> {
  const params = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const queryString = params.toString();

  return apiFetch<PublicCarDto[]>(
    queryString ? `/cars?${queryString}` : "/cars",
    {
      cache: "no-store",
      skipAuth: true,
    }
  );
}

export async function getCarById(
  carId: string
): Promise<PublicCarDto | null> {
  try {
    const response = await apiFetch<PublicCarDto>(`/cars/${carId}`, {
      cache: "no-store",
      skipAuth: true,
    });
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getAdminCarById(
  carId: string
): Promise<AdminCarDto | null> {
  return apiFetch<AdminCarDto>(`/cars/${carId}`, {
    cache: "no-store",
  }).then((response) => response.data);
}

export async function createCar(payload: CreateCarPayload): Promise<PublicCarDto> {
  const response = await apiFetch<PublicCarDto>("/cars", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function updateCar(id: string, payload: UpdateCarPayload): Promise<PublicCarDto> {
  const response = await apiFetch<PublicCarDto>(`/cars/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function deleteCar(id: string): Promise<void> {
  await apiFetch(`/cars/${id}`, { method: "DELETE" });
}

// Admin car listing reuses the public GetCarsParams/CarsResponse shapes —
// GetCarsDto server-side has no `status` filter, so this can't scope to
// e.g. only ACTIVE cars; every car the query matches comes back regardless
// of status (same limitation noted in lib/api/dashboard.ts).
export async function getCarsAdmin(params: GetCarsParams): Promise<CarsResponse> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });
  const response = await apiFetch<PublicCarDto[]>(`/cars?${query.toString()}`);
  return { success: true, data: response.data, meta: response.meta };
}

export interface CheckAvailabilityParams {
  pickupAt: string;
  returnAt: string;
}

export async function getCarAvailability(carId: string, params: CheckAvailabilityParams): Promise<AvailabilityResult> {
  const query = new URLSearchParams({ pickupAt: params.pickupAt, returnAt: params.returnAt });
  const response = await apiFetch<AvailabilityResult>(`/cars/${carId}/availability?${query.toString()}`);
  return response.data;
}

export async function getAvailableCars(params: CheckAvailabilityParams): Promise<PublicCarDto[]> {
  const query = new URLSearchParams({ pickupAt: params.pickupAt, returnAt: params.returnAt });
  const response = await apiFetch<PublicCarDto[]>(`/cars/available?${query.toString()}`);
  return response.data;
}

export async function getCarFilters() {
  const response = await apiFetch<CarsFiltersOptions>("/cars/filters");
  return response.data;
}

export interface MediaLibraryImage {
  publicId: string;
  url: string;
  width: number;
  height: number;
}

export interface MediaLibraryPage {
  images: MediaLibraryImage[];
  nextCursor: string | null;
}

export async function getMediaLibrary(cursor?: string): Promise<MediaLibraryPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const response = await apiFetch<MediaLibraryPage>(`/cars/media/library${query}`);
  return response.data;
}

export async function bulkCreateCars(payload: BulkCreateCarsPayload): Promise<AdminCarDto[]> {
  // Replace this body with however createCar() actually issues its request —
  // same base URL / headers / error handling, just POST to "/cars/bulk".
  const res = await apiFetch<AdminCarDto[]>(`/cars/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    skipAuth: false,
    body: JSON.stringify(payload),
  });
  return res.data;
}

