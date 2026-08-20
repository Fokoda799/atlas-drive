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


export type Role = "ADMIN" | "STAFF";

export interface CurrentUser {
  id: string;
  email: string | null;
  name: string | null;
  role: Role;
}

export interface LoginPayload {
  email?: string;
  name?: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse extends AuthTokens {
  user: CurrentUser;
}

export type ReservationStatus = "PENDING" | "WAITING" | "CONFIRMED" | "REJECTED" | "CANCELLED" | "EXPIRED";
export type CarStatus = "ACTIVE" | "MAINTENANCE" | "HIDDEN";

export interface AdminReservationDto {
  id: string;
  carId: string;
  car?: { id: string; brand: string; model: string };
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  pickupAt: string;
  returnAt: string;
  pickupCity: string;
  pickupAddress: string | null;
  rentalDays: number;
  customerPricePerDay: string;
  totalPrice: string;
  status: ReservationStatus;
  customerNotes: string | null;
  adminNotes: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
  createdAt: string;
  confirmedAt: string | null;
  rejectedAt: string | null;
  cancelledAt: string | null;
}

export interface ListReservationsParams {
  page?: number;
  limit?: number;
  status?: ReservationStatus;
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RejectReservationPayload {
  reason: string;
}

export interface CancelReservationPayload {
  reason: string;
}


export interface CreateCarPayload {
  registrationNumber: string;
  brand: string;
  model: string;
  year: number;
  basePricePerDay: number;
  markupRate: number;
  transmission: "MANUAL" | "AUTOMATIC";
  fuelType: "PETROL" | "DIESEL" | "HYBRID" | "ELECTRIC";
  seats: number;
  airConditioning?: boolean;
  currentMileage?: number;
}

export type UpdateCarPayload = Partial<Omit<CreateCarPayload, "registrationNumber">>;
