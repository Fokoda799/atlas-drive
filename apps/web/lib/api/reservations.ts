import {
  ReservationCar,
  AvailabilityCheckParams,
  AvailabilityResult,
  CreateReservationPayload,
  CreateReservationResult,
  ListReservationsParams,
  PaginatedMeta,
  AdminReservationDto,
  RejectReservationPayload,
  CancelReservationPayload,
} from "@/lib/types";
import { FEATURED_CARS } from "@/lib/mock-data";
import { getCarById } from "./cars";
import { getAccessToken } from "./token-storage";
import { apiFetch } from "./api-fetch";

const MOCK_DELAY_MS = 500;

function delay<T>(value: T, ms = MOCK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// TODO: Connect to GET /api/v1/cars/:id
export async function getCarForReservation(carId: string): Promise<ReservationCar | null> {
  const car = await getCarById(carId);
  if (!car) return delay(null);

  const reservationCar: ReservationCar = {
    id: car.id,
    brand: car.brand,
    model: car.model,
    year: car.year,
    pricePerDay: car.pricePerDay.toString(),
    transmission: car.transmission,
    fuelType: car.fuelType,
    seats: car.seats,
    airConditioning: car.airConditioning ?? true,
    images: car.images ? [{ id: `${car.id}_img_1`, url: car.images[0].url, position: 0 }] : [],
  };

  return reservationCar
}

// TODO: Connect to GET /api/v1/cars/:id/availability
export async function checkReservationAvailability(
  params: AvailabilityCheckParams
): Promise<AvailabilityResult> {
  const car = FEATURED_CARS.find((c) => c.id === params.carId);

  // Mock rule only: cars flagged `available: false` in mock data are
  // treated as unavailable for any date range, with a fixed return date.
  if (car && !car.availability?.available) {
    return delay({ available: false, availableFrom: "2026-08-25T10:00:00.000Z" });
  }

  return delay({ available: true, availableFrom: null });
}

export async function createReservation(
  payload: CreateReservationPayload
): Promise<CreateReservationResult> {
  const reservation = await apiFetch<CreateReservationResult>(
    "/reservations",
    {
      method: "POST",
      body: JSON.stringify(payload),
      skipAuth: true,
    } 
  );

  return reservation.data;
}

export async function getReservations(
  params: ListReservationsParams
): Promise<{ data: AdminReservationDto[]; meta: PaginatedMeta }> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.status) query.set("status", params.status);

  const response = await apiFetch<AdminReservationDto[]>(`/reservations?${query.toString()}`);
  return { data: response.data, meta: response.meta };
}

export async function getReservationById(id: string): Promise<AdminReservationDto> {
  const response = await apiFetch<AdminReservationDto>(`/reservations/${id}`);
  return response.data;
}

export async function confirmReservation(id: string): Promise<AdminReservationDto> {
  const response = await apiFetch<AdminReservationDto>(`/reservations/${id}/confirm`, { method: "POST" });
  return response.data;
}

export async function rejectReservation(id: string, payload: RejectReservationPayload): Promise<AdminReservationDto> {
  const response = await apiFetch<AdminReservationDto>(`/reservations/${id}/reject`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function cancelReservation(id: string, payload: CancelReservationPayload): Promise<AdminReservationDto> {
  const response = await apiFetch<AdminReservationDto>(`/reservations/${id}/cancel`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}