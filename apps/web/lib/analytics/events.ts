export type AnalyticsUiLocation =
  | "navbar"
  | "hero"
  | "vehicle_list"
  | "vehicle_detail"
  | "reservation"
  | "footer"
  | "about_contact"
  | "admin_confirmation"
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

export interface SearchEventParams {
  search_term?: string;

  pickup_city?: string;

  pickup_at?: string;
  return_at?: string;

  ui_location?: AnalyticsUiLocation;
}

export interface AvailabilityEventParams {
  car_id: string;

  available: boolean;

  pickup_city?: string;

  pickup_at?: string;
  return_at?: string;

  ui_location?: AnalyticsUiLocation;
}

export interface ReservationEventParams {
  car_id: string;

  value?: number;
  currency?: AnalyticsCurrency;

  pickup_city?: string;

  pickup_at?: string;
  return_at?: string;

  ui_location?: AnalyticsUiLocation;
}
