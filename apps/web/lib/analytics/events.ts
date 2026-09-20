import type {
  CarCategory,
  PublicCarDto,
  ReservationCar,
} from "@/lib/types";

export type AnalyticsLocation =
  | "navbar"
  | "hero"
  | "seo_landing"
  | "vehicle_list"
  | "vehicle_detail"
  | "reservation"
  | "footer"
  | "contact"
  | "other";

export type AnalyticsCurrency = "MAD" | "EUR" | "USD";

export interface AnalyticsVehicleItem {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  price?: number;
  quantity?: number;

  fuel_type?: string;
  transmission?: string;
  seats?: number;
  doors?: number;
  year?: number;
}

export interface AnalyticsPageContext {
  page_type:
    | "home"
    | "seo_landing"
    | "cars"
    | "car_detail"
    | "reservation"
    | "other";

  landing_page?: string;
  landing_city?: string;
  landing_location?: string;
  locale?: string;
}

export interface SearchEventParams {
  search_term?: string;

  pickup_city?: string;

  pickup_at?: string;
  return_at?: string;

  source?: AnalyticsLocation;
  landing_page?: string;
}

export interface AvailabilityEventParams {
  car_id: string;

  available: boolean;

  pickup_city?: string;

  pickup_at?: string;
  return_at?: string;

  source?: AnalyticsLocation;
  landing_page?: string;
}

export interface ReservationEventParams {
  car_id: string;

  reservation_id?: string;

  value?: number;
  currency?: AnalyticsCurrency;

  pickup_city?: string;

  pickup_at?: string;
  return_at?: string;

  source?: AnalyticsLocation;
  landing_page?: string;
}
