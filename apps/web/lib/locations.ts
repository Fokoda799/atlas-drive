export const DELIVERY_CITIES = [
  {
    slug: "tanger",
    searchValue: "Tangier",
    nameKey: "cities.tanger",
    airportKey: "airports.ibnBattouta",
    pagePath: "/location-voiture/tanger",
  },
  {
    slug: "rabat",
    searchValue: "Rabat",
    nameKey: "cities.rabat",
    airportKey: "airports.rabatSale",
    pagePath: "/location-voiture/rabat",
  },
  {
    slug: "casablanca",
    searchValue: "Casablanca",
    nameKey: "cities.casablanca",
    airportKey: "airports.mohammedV",
    pagePath: "/location-voiture/casablanca",
  },
  // {
  //   slug: "berrechid",
  //   searchValue: "Berrechid",
  //   nameKey: "cities.berrechid",
  //   airportKey: null,
  //   pagePath: "/location-voiture/berrechid",
  // },
  // {
  //   slug: "el-jadida",
  //   searchValue: "El Jadida",
  //   nameKey: "cities.elJadida",
  //   airportKey: null,
  //   pagePath: "/location-voiture/el-jadida",
  // },
  {
    slug: "marrakech",
    searchValue: "Marrakech",
    nameKey: "cities.marrakech",
    airportKey: "airports.marrakechMenara",
    pagePath: "/location-voiture/marrakech",
  },
] as const;

export type DeliveryCitySlug = (typeof DELIVERY_CITIES)[number]["slug"];
export type DeliveryType = "airport" | "address";

export function getDeliveryCity(value: string | null | undefined) {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  return DELIVERY_CITIES.find(
    (city) =>
      city.slug === normalized ||
      city.searchValue.toLowerCase() === normalized,
  );
}
