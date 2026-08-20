"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ShieldCheck, Headphones, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RentalSearch, type RentalSearchState } from "@/components/home/rental-search";

interface CarReservationCardProps {
  carId: string;
  pricePerDay: string;
  initialLocation?: string;
  initialPickupAt?: string;
  initialReturnAt?: string;
}

export function CarReservationCard({
  carId,
  pricePerDay,
  initialLocation,
  initialPickupAt,
  initialReturnAt,
}: CarReservationCardProps) {
  const t = useTranslations("carDetails.reservationCard");
  const locale = useLocale();
  const router = useRouter();

  const [search, setSearch] = useState<RentalSearchState>({
    pickupCity: initialLocation ?? null,
    pickupAt: initialPickupAt ?? "",
    returnAt: initialReturnAt ?? "",
  });

  const canReserve = Boolean(search.pickupCity && search.pickupAt && search.returnAt);

  function handleReserve() {
    if (!canReserve || !search.pickupCity) return;
    const params = new URLSearchParams({
      carId,
      location: search.pickupCity,
      pickupAt: search.pickupAt,
      returnAt: search.returnAt,
    });
    router.push(`/${locale}/cars/reserve?${params.toString()}`);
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
        dateClassName="h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        showSearchButton={false}
        hideDatePrompt
      />

      <Button className="mt-4 w-full" size="lg" disabled={!canReserve} onClick={handleReserve}>
        {t("reserveCta")}
      </Button>

      <ul className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-success" />
          {t("trustSecure")}
        </li>
        <li className="flex items-center gap-2">
          <MapPinned aria-hidden="true" className="h-4 w-4 shrink-0 text-success" />
          {t("trustFlexiblePickup")}
        </li>
        <li className="flex items-center gap-2">
          <Headphones aria-hidden="true" className="h-4 w-4 shrink-0 text-success" />
          {t("trustSupport")}
        </li>
      </ul>
    </div>
  );
}
