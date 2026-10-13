import type {
  AnalyticsUiLocation,
  AnalyticsVehicleItem,
  AvailabilityEventParams,
  ReservationEventParams,
  SearchEventParams,
} from "./events";

declare global {
  interface Window {
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
  }
}

const trackedConfirmations = new Set<string>();
const configuredGaIds = new Set<string>();

function track(eventName: string, params?: object) {
  if (
    typeof window === "undefined" ||
    typeof window.gtag !== "function"
  ) {
    return;
  }

  window.gtag("event", eventName, params);
}

export const analytics = {
  viewVehicle(
    vehicle: AnalyticsVehicleItem,
    context?: {
      ui_location?: AnalyticsUiLocation;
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
      ui_location?: AnalyticsUiLocation;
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

      ui_location: params.ui_location,
    });
  },

  search(params: SearchEventParams) {
    track("search", params);
  },

  viewAvailability(params: AvailabilityEventParams) {
    track("check_anvalbltiy", params);
  },

  startForm() {
    track("start_form");
  },

  beginReservation(params: {
    vehicle: AnalyticsVehicleItem;

    value?: number;

    pickup_city?: string;
    pickup_at?: string;
    return_at?: string;

    ui_location?: AnalyticsUiLocation;
  }) {
    track("start_checkout", {
      currency: "MAD",
      value: params.value,

      pickup_city: params.pickup_city,
      pickup_at: params.pickup_at,
      return_at: params.return_at,

      ui_location: params.ui_location,

      items: [params.vehicle],
    });
  },

  submitReservation(params: ReservationEventParams) {
    track("submit_reservation", params);
  },

  reservationConfirmed(
    reservationId: string,
    params: ReservationEventParams,
  ) {
    if (typeof window === "undefined" || trackedConfirmations.has(reservationId)) return;

    const gaId = document.body.dataset.gaId || process.env.NEXT_PUBLIC_GA_ID;
    if (!gaId) return;

    if (typeof window.gtag !== "function") {
      window.dataLayer = window.dataLayer ?? [];
      window.gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
    }

    if (!configuredGaIds.has(gaId)) {
      window.gtag("config", gaId, { send_page_view: false });
      configuredGaIds.add(gaId);
    }

    if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    }

    trackedConfirmations.add(reservationId);
    track("reservation_confirmed", {
      ...params,
      ui_location: "admin_confirmation",
      page_location: `${window.location.origin}/admin-panel/reservations`,
      page_title: "Reservation confirmation",
    });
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
    ui_location?: AnalyticsUiLocation;
    lead_source?: string;
  }) {
    track("generate_lead", params);
  },

  qualifyLead(params?: {
    ui_location?: string;
  }) {
    track("qualify_lead", params);
  },

  closeConvertLead(params?: {
    ui_location?: string;
  }) {
    track("close_convert_lead", params);
  },

  whatsapp(
    uiLocation: AnalyticsUiLocation,
  ) {
    track("click_whatsapp", {
      ui_location: uiLocation,
    });
  },

  phone(
    uiLocation: AnalyticsUiLocation,
  ) {
    track("click_phone", {
      ui_location: uiLocation,
    });
  },

  map(
    uiLocation: AnalyticsUiLocation,
  ) {
    track("click_map", {
      ui_location: uiLocation,
    });
  },
};
