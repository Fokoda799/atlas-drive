"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Check, Clock3, Cog, Fuel, Users } from "lucide-react";
import { CarSketch } from "@/components/cars/car-sketch";
import { Money } from "@/components/currency/money";
import { PublicCarDto, CarFeature } from "@/lib/types";
import { calculateRentalDays } from "@/lib/rental-days";
import { getLocalePathname } from "@/lib/seo/alternates";
import { useHydrated } from "@/lib/use-hydrated";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import type { DeliveryType } from "@/lib/locations";
import { HorizontalScrollArea } from "../ui/HorizontalScrollArea";

interface CarCardProps {
  car: PublicCarDto;
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
  delivery?: DeliveryType;
}

const SHOW_CAR_PHOTO = false;
const TOTAL_AMOUNT_MARKER = "__TOTAL_AMOUNT__";
const BUSINESS_TIME_ZONE = "Africa/Casablanca";

const FEATURE_LABELS: Record<CarFeature, string> = {
  AIR_CONDITIONING: "features.AIR_CONDITIONING",
  BACKUP_CAMERA: "features.BACKUP_CAMERA",
  CRUISE_CONTROL: "features.CRUISE_CONTROL",
  BLUETOOTH: "features.BLUETOOTH",
  START_STOP: "features.START_STOP",
  GPS: "features.GPS",
  PARKING_SENSORS: "features.PARKING_SENSORS",
  USB: "features.USB",
  APPLE_CARPLAY: "features.APPLE_CARPLAY",
  ANDROID_AUTO: "features.ANDROID_AUTO",
  CHILD_SEAT: "features.CHILD_SEAT",
  KEYLESS_ENTRY: "features.KEYLESS_ENTRY",
  AUTOMATIC_CLIMATE_CONTROL: "features.AUTOMATIC_CLIMATE_CONTROL",
};

export function CarCard({ car, pickupAt, returnAt, pickupCity, delivery }: CarCardProps) {
  const t = useTranslations("carsV2.card");
  const tCar = useTranslations("carCard");
  const tHero = useTranslations("hero");
  const locale = useLocale();
  const hydrated = useHydrated();

  const reserveParams = new URLSearchParams({ carId: car.id });
  if (pickupCity) reserveParams.set("pickupCity", pickupCity);
  if (pickupAt) reserveParams.set("pickupAt", pickupAt);
  if (returnAt) reserveParams.set("returnAt", returnAt);
  if (delivery) reserveParams.set("delivery", delivery);

  const detailsParams = new URLSearchParams();
  if (pickupCity) detailsParams.set("location", pickupCity);
  if (pickupAt) detailsParams.set("pickupAt", pickupAt);
  if (returnAt) detailsParams.set("returnAt", returnAt);
  if (delivery) detailsParams.set("delivery", delivery);
  const detailsQuery = detailsParams.toString();
  const detailsHref = getLocalePathname(
    locale,
    `/cars/${car.id}${detailsQuery ? `?${detailsQuery}` : ""}`,
  );
  const available = !car.availability || car.availability.available;
  const rentalDays = pickupAt && returnAt ? calculateRentalDays(pickupAt, returnAt) : 0;
  const rentalTotal = rentalDays * Number(car.pricePerDay);
  const totalForDaysText = t("totalForDays", {
    total: TOTAL_AMOUNT_MARKER,
    days: rentalDays,
  });
  const totalAmountIndex = totalForDaysText.indexOf(TOTAL_AMOUNT_MARKER);
  if (totalAmountIndex === -1) {
    throw new Error('The "carsV2.card.totalForDays" message must include {total}.');
  }

  return (
    <article className="group flex h-full min-w-0 flex-col bg-background transition-colors hover:bg-surface">
      <div className="relative flex h-[168px] items-end overflow-hidden px-5 text-foreground sm:h-44 sm:px-7">
        <p className="absolute start-5 top-4 text-sm text-muted-foreground sm:start-7">
          {tHero(`carCategories.${car.category}`)}
        </p>

        {car.availability && (
          <p
            className={`absolute end-4 top-4 inline-flex min-h-9 max-w-[65%] items-center gap-1.5 rounded-full border px-2.5 text-xs leading-tight sm:end-6 ${
              car.availability.available
                ? "border-border bg-green-700/10 text-green-500"
                : "border-border bg-muted text-muted-foreground"
            }`}
          >
            {car.availability.available ? (
              <>
                <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                {t("available")}
              </>
            ) : car.availability.availableFrom ? (
              <>
                <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0" />
                {t("availableFrom", {
                  date: new Intl.DateTimeFormat(locale, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: hydrated ? BUSINESS_TIME_ZONE : "UTC",
                  }).format(new Date(car.availability.availableFrom)),
                })}
              </>
            ) : (
              <>
                <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0" />
                {tCar("unavailable")}
              </>
            )}
          </p>
        )}

        <Link
          href={detailsHref}
        >
          {SHOW_CAR_PHOTO && car.images?.[0]?.url ? (
            <Image
              src={car.images[0].url}
              alt=""
              fill
              className="object-cover"
              sizes="(min-width: 1000px) 33vw, (min-width: 900px) 50vw, 100vw"
            />
          ) : (
            <div
              aria-hidden="true"
              className="cars-card-car relative z-10 w-full max-w-[250px] transition-transform duration-500 ease-out group-hover:ltr:translate-x-[18px] group-hover:rtl:-translate-x-[18px] group-focus-within:ltr:translate-x-[18px] group-focus-within:rtl:-translate-x-[18px]"
            >
              <CarSketch category={car.category} variant="silhouette" />
            </div>
          )}
        </Link>

        <span
          aria-hidden="true"
          className="cars-road pointer-events-none absolute inset-x-0 bottom-1 h-1"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-4 sm:px-7">
        <h3 className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
          <Link
            href={detailsHref}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {car.brand} <span className="font-light">{car.model}</span>
          </Link>
        </h3>

        <HorizontalScrollArea
          className="border-y border-border overflow-auto"
        >
          <ul className="flex w-max min-w-full flex-nowrap items-center text-sm">
            <li className="flex min-h-11 shrink-0 items-center gap-2 pe-3 text-foreground">
              <Users
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground"
              />
              {t("seats", { count: car.seats })}
            </li>

            <li className="flex min-h-11 shrink-0 items-center gap-2 border-s border-border px-3 text-foreground">
              <Cog
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground"
              />
              {tCar(`transmission.${car.transmission}`)}
            </li>

            <li className="flex min-h-11 shrink-0 items-center gap-2 border-s border-border px-3 text-foreground">
              <Fuel
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground"
              />
              {tCar(`fuelType.${car.fuelType}`)}
            </li>

            {car.year !== null && (
              <li className="flex min-h-11 shrink-0 items-center border-s border-border ps-3 text-muted-foreground">
                {car.year}
              </li>
            )}
          </ul>
        </HorizontalScrollArea>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-2">
          <div>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-medium leading-none tracking-tight">
                <Money amount={car.pricePerDay} />
              </p>
              <span className="text-sm text-muted-foreground">
                {t("perDay")}
              </span>
            </div>

            {rentalDays > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                {totalForDaysText.slice(0, totalAmountIndex)}
                <Money amount={rentalTotal} />
                {totalForDaysText.slice(totalAmountIndex + TOTAL_AMOUNT_MARKER.length)}
              </p>
            )}
          </div>

          {available ? (
            <Link
              href={getLocalePathname(locale, `/cars/reserve?${reserveParams.toString()}`)}
              onClick={() =>
                analytics.beginReservation({
                  vehicle: publicCarToAnalyticsItem(car),
                  ui_location: "vehicle_list",
                })
              }
              className="inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              {t("request")}
            </Link>
          ) : (
            <Link
              href={detailsHref}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-foreground px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              {t("details")}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
