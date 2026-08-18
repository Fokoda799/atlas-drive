export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
  meta?: null;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  meta: any;
}

export type FuelType =
  | "PETROL"
  | "DIESEL"
  | "HYBRID"
  | "ELECTRIC";

export type Transmission =
  | "MANUAL"
  | "AUTOMATIC";

export interface PublicCarDto {
  id: string;
  brand: string;
  model: string;
  year: number | null;

  pricePerDay: string;

  transmission: Transmission;
  fuelType: FuelType;

  seats: number;
  airConditioning: boolean;

  images?: {
    id: string;
    url: string;
    position: number;
  }[];

  availability?: {
    available: boolean;
    availableFrom: string | null;
  };
}

export interface GetCarsParams {
  page?: number;
  limit?: number;
  pickupCity?: string;
  brand?: string;
  fuelType?: string;
  transmission?: string;
  seats?: number;
  minPrice?: number;
  maxPrice?: number;
  pickupAt?: string;
  returnAt?: string;
  sort?: "recommended" | "priceLow" | "priceHigh" | "newest";
}

export interface CarsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CarsResponse {
  success: boolean;
  data: PublicCarDto[];
  meta: CarsMeta;
}

export interface ReservationCarImage {
  id: string;
  url: string;
  position: number;
}

export interface ReservationCar {
  id: string;
  brand: string;
  model: string;
  year: number | null;
  pricePerDay: string;
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
  airConditioning: boolean;
  images: ReservationCarImage[];
}

export interface ReservationFormData {
  carId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  pickupAt: string;
  returnAt: string;
  pickupCity: string;
  pickupAddress?: string;
  customerNotes?: string;
}

export interface AvailabilityCheckParams {
  carId: string;
  pickupAt: string;
  returnAt: string;
}

export interface AvailabilityResult {
  available: boolean;
  availableFrom: string | null;
}

export type CreateReservationPayload = ReservationFormData;

export interface CreateReservationResult {
  referenceNumber: string;
}
