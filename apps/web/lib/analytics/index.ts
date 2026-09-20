import type {
  AnalyticsLocation,
  AnalyticsVehicleItem,
  AvailabilityEventParams,
  ReservationEventParams,
  SearchEventParams,
} from "./events";

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "js",
      target: string | Date,
      params?: Record<string, unknown>,
    ) => void;
  }
}

function track(
  eventName: string,
  params?: any,
) {
  if (
    typeof window === "undefined" ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  window.gtag("event", eventName, params);
}

export const analytics = {
  pageContext(params: {
    page_type: string;
    landing_page?: string;
    landing_city?: string;
    landing_location?: string;
    locale?: string;
  }) {
    track("page_context", params);
  },

  viewVehicle(
    vehicle: AnalyticsVehicleItem,
    context?: {
      source?: AnalyticsLocation;
      landing_page?: string;
    },
  ) {
    track("view_item", {
      currency: "MAD",
      items: [vehicle],

      ...context,
    });
  },

  viewVehicleList(
    vehicles: AnalyticsVehicleItem[],
    params: {
      list_id: string;
      list_name: string;
      source?: AnalyticsLocation;
      landing_page?: string;
    },
  ) {
    track("view_item_list", {
      currency: "MAD",

      item_list_id: params.list_id,
      item_list_name: params.list_name,

      items: vehicles.map((vehicle, index) => ({
        ...vehicle,
        index,
      })),

      source: params.source,
      landing_page: params.landing_page,
    });
  },

  search(params: SearchEventParams) {
    track("search", params);
  },

  viewAvailability(params: AvailabilityEventParams) {
    track("view_availability", params);
  },

  beginReservation(params: {
    vehicle: AnalyticsVehicleItem;

    value?: number;

    pickup_city?: string;
    pickup_at?: string;
    return_at?: string;

    source?: AnalyticsLocation;
    landing_page?: string;
  }) {
    track("begin_checkout", {
      currency: "MAD",
      value: params.value,

      pickup_city: params.pickup_city,
      pickup_at: params.pickup_at,
      return_at: params.return_at,

      source: params.source,
      landing_page: params.landing_page,

      items: [params.vehicle],
    });
  },

  submitReservation(params: ReservationEventParams) {
    track("submit_reservation", params);
  },

  reservationConfirmed(params: ReservationEventParams) {
    track("reservation_confirmed", params);
  },

  purchase(params: {
    transaction_id: string;
    value: number;

    vehicle: AnalyticsVehicleItem;
  }) {
    track("purchase", {
      transaction_id: params.transaction_id,

      currency: "MAD",
      value: params.value,

      items: [params.vehicle],
    });
  },

  generateLead(params?: {
    source?: AnalyticsLocation;
    lead_source?: string;
    landing_page?: string;
  }) {
    track("generate_lead", params);
  },

  qualifyLead(params?: {
    source?: string;
  }) {
    track("qualify_lead", params);
  },

  closeConvertLead(params?: {
    source?: string;
  }) {
    track("close_convert_lead", params);
  },

  whatsapp(
    location: AnalyticsLocation,
    landingPage?: string,
  ) {
    track("click_whatsapp", {
      location,
      landing_page: landingPage,
    });
  },

  phone(
    location: AnalyticsLocation,
    landingPage?: string,
  ) {
    track("click_phone", {
      location,
      landing_page: landingPage,
    });
  },

  map(
    location: AnalyticsLocation,
    landingPage?: string,
  ) {
    track("click_map", {
      location,
      landing_page: landingPage,
    });
  },
};
