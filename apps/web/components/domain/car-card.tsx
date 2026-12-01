"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { getLocalePathname } from "@/lib/seo/alternates";
import {
  CalendarDays,
  Fuel,
  Cog,
  Users,
  CheckCircle2,
  Snowflake,
  Camera,
  Gauge,
  Bluetooth,
  Power,
  Navigation,
  CircleParking,
  Usb,
  Smartphone,
  Baby,
  KeyRound,
  Wind,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { PublicCarDto, CarFeature, CarCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Money } from "@/components/currency/money";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import type { DeliveryType } from "@/lib/locations";

interface CarCardProps {
  car: PublicCarDto;
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
  delivery?: DeliveryType;
}

const CATEGORY_STYLES: Record<CarCategory, string> = {
  ECONOMY: "bg-blue-500 text-white",
  COMPACT: "bg-teal-500 text-white",
  SEDAN: "bg-indigo-500 text-white",
  SUV: "bg-emerald-600 text-white",
  FAMILY: "bg-amber-500 text-black",
  LUXURY: "bg-purple-700 text-white",
};

const reserveButtonClasses =
  "inline-flex items-center justify-center rounded-md border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const FEATURE_ICONS: Record<CarFeature, React.ComponentType<{ className?: string }>> = {
  AIR_CONDITIONING: Snowflake,
  BACKUP_CAMERA: Camera,
  CRUISE_CONTROL: Gauge,
  BLUETOOTH: Bluetooth,
  START_STOP: Power,
  GPS: Navigation,
  PARKING_SENSORS: CircleParking,
  USB: Usb,
  APPLE_CARPLAY: Smartphone,
  ANDROID_AUTO: Smartphone,
  CHILD_SEAT: Baby,
  KEYLESS_ENTRY: KeyRound,
  AUTOMATIC_CLIMATE_CONTROL: Wind,
};

export function CarCard({ car, pickupAt, returnAt, pickupCity, delivery }: CarCardProps) {
  const t = useTranslations("carCard");
  const locale = useLocale();
  const isRtl = locale === "ar";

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

  const hasAvailabilityData = Boolean(car.availability);
  const isAvailable = !hasAvailabilityData || car.availability?.available === true;

  return (
    <Card
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow duration-300",
        hasAvailabilityData && !isAvailable && "opacity-75 grayscale-[0.3]"
      )}
    >
      <Link
        href={getLocalePathname(
          locale,
          `/cars/${car.id}${detailsQuery ? `?${detailsQuery}` : ""}`,
        )}
        className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[8/5] overflow-hidden bg-neutral-100">
          {car?.images?.[0]?.url ? (
            <Image
              src={car.images[0].url}
              alt={`${car.brand} ${car.model}`}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-sm text-neutral-400">
              {t("noImage")}
            </div>
          )}

          <div
            className={cn(
              "absolute top-0 max-w-[78%] bg-secondary px-4 py-3 pe-8 text-secondary-foreground [clip-path:polygon(0_0,100%_0,80%_100%,0_100%)] rtl:[clip-path:polygon(0_0,100%_0,100%_100%,20%_100%)]",
              isRtl ? "right-0" : "left-0"
            )}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider opacity-70">{car.brand}</p>
            <p className="truncate text-lg font-black uppercase leading-tight">{car.model}</p>
          </div>

          {hasAvailabilityData && (
            <div className="absolute start-4 top-16">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide shadow-sm",
                  isAvailable ? "bg-success text-success-foreground" : "bg-neutral-700/90 text-white"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isAvailable ? t("available") : t("unavailable")}
              </span>
            </div>
          )}

          {/* Features — now overlaid on the bottom of the image itself, not
              below the stat grid. A gradient scrim behind the text keeps it
              legible regardless of what the photo looks like at that spot. */}
          {car.features.length > 0 && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent px-3 pb-2.5 pt-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                {car.features.slice(0, 4).map((feature) => {
                  const Icon = FEATURE_ICONS[feature];
                  return (
                    <span
                      key={feature}
                      className="flex items-center gap-1 rounded-full bg-black/30 px-2 py-1 text-[16px] font-medium text-white backdrop-blur-sm"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {t(`features.${feature}`)}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 divide-x divide-border border-b border-border bg-muted/40">
          <StatCell icon={<CalendarDays className="h-4 w-4" />} label={t("yearLabel")} value={car.year ?? "—"} />
          <StatCell icon={<Fuel className="h-4 w-4" />} label={t("fuelTypeLabel")} value={t(`fuelType.${car.fuelType}`)} />
          <StatCell
            icon={<Cog className="h-4 w-4" />}
            label={t("transmissionLabel")}
            value={t(`transmission.${car.transmission}`)}
          />
          <StatCell icon={<Users className="h-4 w-4" />} label={t("seatsLabel")} value={car.seats} />
        </div>
      </Link>

      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-2xl tracking-tight text-neutral-900">
            <Money amount={car.pricePerDay} />
          </span>
          <span className="text-sm font-medium text-neutral-400">{t("perDay")}</span>
        </div>

        <Link
          href={isAvailable ? getLocalePathname(locale, `/cars/reserve?${reserveParams.toString()}`) : "#"}
          aria-disabled={!isAvailable}
          tabIndex={isAvailable ? 0 : -1}
          onClick={(e) => {
            if (!isAvailable) {
              e.preventDefault();
              return;
            }
            analytics.beginReservation({
              vehicle: publicCarToAnalyticsItem(car),
              ui_location: "vehicle_list",
            })
          }}
          className={reserveButtonClasses}
        >
          {t("reserve")}
        </Link>
      </div>
    </Card>
  );
}

function StatCell({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2 py-3 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  );
}
