"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ShieldCheck, Headphones, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RentalSearch, type RentalSearchState } from "@/components/home/rental-search";
import { calculateRentalDays } from "@/lib/rental-days";
import { Money } from "@/components/currency/money";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";
import { getLocalePathname } from "@/lib/seo/alternates";
import { DeliveryType } from "@/lib/locations";


interface CarReservationCardProps {
  car: PublicCarDto;
  pricePerDay: string;
  initialLocation?: string;
  initialPickupAt?: string;
  initialReturnAt?: string;
  delivery?: DeliveryType;
}

export function CarReservationCard({
  car,
  pricePerDay,
  initialLocation,
  initialPickupAt,
  initialReturnAt,
  delivery,
}: CarReservationCardProps) {
  const t = useTranslations("carDetails.reservationCard");
  const locale = useLocale();
  const router = useRouter();

  const [search, setSearch] = useState<RentalSearchState>({
    pickupCity: initialLocation ?? null,
    pickupAt: initialPickupAt ?? "",
    returnAt: initialReturnAt ?? "",
  });

  const days =
    search.pickupAt && search.returnAt
      ? calculateRentalDays(search.pickupAt, search.returnAt)
      : 0;

  const total = days * Number(pricePerDay);

  const canReserve = Boolean(search.pickupCity && search.pickupAt && search.returnAt);

  function handleReserve() {
    if (!canReserve || !search.pickupCity) return;
    const params = new URLSearchParams({
      carId: car.id,
      pickupCity: search.pickupCity,
      pickupAt: search.pickupAt,
      returnAt: search.returnAt,
    });
    if (delivery) params.set("delivery", delivery);
    analytics.beginReservation({
      vehicle: publicCarToAnalyticsItem(car),
      value: total,
      ui_location: "vehicle_detail",
    })
    router.push(getLocalePathname(locale, `/cars/reserve?${params.toString()}`));
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-2xl font-bold text-foreground">
          {pricePerDay} MAD
          <span className="text-sm font-normal text-muted-foreground"> / {t("day")}</span>
        </span>
      </div>

      <RentalSearch
        variant="summary"
        value={search}
        onChange={setSearch}
        className="border-none bg-transparent shadow-none"
        dateClassName="min-h-[44px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        showSearchButton={false}
        hideDatePrompt
      />

      <Button className="mt-4 w-full" size="lg" disabled={!canReserve} onClick={handleReserve}>
        {t("reserveCta")}
      </Button>

      
      {days > 0 && (
        <div className="mt-4 space-y-1.5 rounded-lg bg-muted p-3 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>
              {days} {t("days", { count: days })} × <Money amount={pricePerDay} />
            </span>
            <span><Money amount={total} /></span>
          </div>
          <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-foreground">
            <span>{t("total")}</span>
            <span><Money amount={total} /></span>
          </div>
        </div>
      )}
    </div>
  );
}
