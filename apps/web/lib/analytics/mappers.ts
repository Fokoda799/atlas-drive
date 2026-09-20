import type {
  PublicCarDto,
  ReservationCar,
} from "@/lib/types";

import type { AnalyticsVehicleItem } from "./events";

function parsePrice(price: string): number | undefined {
  const value = Number(price);

  return Number.isFinite(value) ? value : undefined;
}

export function publicCarToAnalyticsItem(
  car: PublicCarDto,
): AnalyticsVehicleItem {
  return {
    item_id: car.id,
    item_name: `${car.brand} ${car.model}`,
    item_brand: car.brand,
    item_category: car.category,
    price: parsePrice(car.pricePerDay),
    quantity: 1,

    fuel_type: car.fuelType,
    transmission: car.transmission,
    seats: car.seats,
    doors: car.doors,
    year: car.year ?? undefined,
  };
}

export function reservationCarToAnalyticsItem(
  car: ReservationCar,
): AnalyticsVehicleItem {
  return {
    item_id: car.id,
    item_name: `${car.brand} ${car.model}`,
    item_brand: car.brand,
    item_category: undefined,
    price: parsePrice(car.pricePerDay),
    quantity: 1,

    fuel_type: car.fuelType,
    seats: car.seats,
  };
}
