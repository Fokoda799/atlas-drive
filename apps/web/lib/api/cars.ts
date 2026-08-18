import { apiFetch } from "@/lib/api/client";
import { GetCarsParams, PublicCarDto, CarsResponse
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
    }
  );
}

export async function getCarById(carId: string): Promise<PublicCarDto | null> {
  return apiFetch<PublicCarDto>(`/cars/${carId}`, {
    cache: "no-store",
  }).then((response) => response.data);
}
