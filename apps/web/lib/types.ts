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

export type CarFeature =
  | "AIR_CONDITIONING"
  | "BACKUP_CAMERA"
  | "CRUISE_CONTROL"
  | "BLUETOOTH"
  | "START_STOP"
  | "GPS"
  | "PARKING_SENSORS"
  | "USB"
  | "APPLE_CARPLAY"
  | "ANDROID_AUTO"
  | "CHILD_SEAT"
  | "KEYLESS_ENTRY"
  | "AUTOMATIC_CLIMATE_CONTROL";

export interface PublicCarDto {
  id: string;
  slug?: string | null;
  brand: string;
  model: string;
  year: number | null;
  descriptionFr?: string | null;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  pricePerDay: string;
  category: CarCategory;
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
  doors: number;
  features: CarFeature[];
  images?: ReservationCarImage[];
  availability?: { available: boolean; availableFrom: string | null };
}

export interface AdminCarDto {
  registrationNumber: string;
  currentMileage: number | null;
  basePricePerDay: number;
  markupRate: number;
  status: CarStatus;
  id: string;
  slug?: string | null;
  brand: string;
  model: string;
  year: number | null;
  descriptionFr?: string | null;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  pricePerDay: string;
  category: CarCategory;
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
  doors: number;
  features: CarFeature[];
  images?: ReservationCarImage[];
  availability?: { available: boolean; availableFrom: string | null };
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
  category?: CarCategory;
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

export interface ReservationCar {
  id: string;
  brand: string;
  model: string;
  year: number | null;
  pricePerDay: string;
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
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
export type CarCategory = "ECONOMY" | "COMPACT" | "SEDAN" | "SUV" | "FAMILY" | "LUXURY";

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
  descriptionFr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  basePricePerDay: number;
  markupRate: number;
  category: CarCategory;
  features?: CarFeature[];
  transmission: Transmission;
  fuelType: FuelType;
  seats: number;
  doors: number;
  images?: ReservationCarImage[];
  currentMileage?: number;
}

export type UpdateCarPayload = Partial<Omit<CreateCarPayload, "registrationNumber">> & {
  slug?: string | null;
};

export type CarsFilterState = {
  brand: string | null;
  category: CarCategory | null;
  fuelType: FuelType | null;
  transmission: Transmission | null;
  seats: number | null;
  minPrice: string;
  maxPrice: string;
};

export interface ReservationCarImage {
  id: string;
  url: string;
  publicId: string; // was missing — the backend already returns this
  position: number;
  kind?: CarImageKind;
  isIllustrative?: boolean;
}

export type CarImageKind = "PHOTO" | "CUTOUT";

export interface CreateCarVariant {
  registrationNumber: string;
  currentMileage?: number;
  transmission?: CreateCarPayload["transmission"];
  fuelType?: CreateCarPayload["fuelType"];
}

export interface BulkCreateCarsPayload
  extends Omit<CreateCarPayload, "registrationNumber" | "currentMileage"> {
  variants: CreateCarVariant[];
}

export interface CarsFiltersOptions {
  brands: string[];
  categories: CarCategory[];
  fuelTypes: FuelType[];
  transmissions: Transmission[];
  seats: number[];
  priceRange?: {
    min: number;
    max: number;
  };
}

