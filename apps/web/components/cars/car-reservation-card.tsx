"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { RentalSearch, type RentalSearchState } from "@/components/home/rental-search";
import { calculateRentalDays } from "@/lib/rental-days";
import { Money } from "@/components/currency/money";
import { analytics } from "@/lib/analytics";
import { publicCarToAnalyticsItem } from "@/lib/analytics/mappers";
import { PublicCarDto } from "@/lib/types";
import { getLocalePathname } from "@/lib/seo/alternates";
import { DeliveryCitySlug, DeliveryType } from "@/lib/locations";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";

interface CarReservationCardProps {
  car: PublicCarDto;
  pricePerDay: string;
  initialLocation?: DeliveryCitySlug;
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
  const t = useTranslations("carDetailV2.reservation");
  const locale = useLocale();
  const router = useRouter();
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(delivery ?? "airport");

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
  const unavailable = car.availability?.available === false;
  const missingSelectionKey =
    !search.pickupCity && (!search.pickupAt || !search.returnAt)
      ? "missingCityAndDates"
      : !search.pickupCity
        ? "missingCity"
        : "missingDates";

  function handleReserve() {
    if (!canReserve || !search.pickupCity || unavailable) return;
    const params = new URLSearchParams({
      carId: car.id,
      pickupCity: search.pickupCity,
      pickupAt: search.pickupAt,
      returnAt: search.returnAt,
      delivery: deliveryType,
    });
    analytics.beginReservation({
      vehicle: publicCarToAnalyticsItem(car),
      value: total,
      ui_location: "vehicle_detail",
    });
    router.push(getLocalePathname(locale, `/cars/reserve?${params.toString()}`));
  }

  return (
    <section
      id="reserver"
      aria-labelledby="car-reservation-heading"
      className="car-detail-panel scroll-mt-[calc(var(--navbar-h)_+_16px)] rounded-2xl border border-white/10 bg-[var(--panel)] p-5 text-[var(--panel-ink)] sm:p-6"
    >
      <h2 id="car-reservation-heading" className="sr-only">
        {t("heading")}
      </h2>
      <p className="flex items-baseline gap-2 text-[2rem] font-medium leading-none tracking-tight text-[var(--panel-ink)]">
        <Money amount={pricePerDay} />
        <span className="text-sm font-normal text-[var(--panel-muted)]">{t("perDay")}</span>
      </p>

      <fieldset className="mt-5">
        <legend className="mb-2 text-sm text-[var(--panel-muted)]">{t("delivery")}</legend>
        <div className="flex overflow-hidden border border-white/15">
          {(["airport", "address"] as const).map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={deliveryType === type}
              onClick={() => setDeliveryType(type)}
              className={`min-h-11 flex-1 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${
                deliveryType === type
                  ? "bg-[var(--accent)] font-medium text-[var(--on-accent)]"
                  : "bg-transparent text-[var(--panel-ink)] hover:bg-white/5"
              }`}
            >
              {t(type)}
            </button>
          ))}
        </div>
      </fieldset>

      <RentalSearch
        variant="summary"
        value={search}
        onChange={setSearch}
        className="car-detail-search mt-4 rounded-none border border-white/15 bg-bg shadow-none"
        dateClassName="min-h-12 w-full rounded-none border-white/15 bg-transparent px-3 py-2 text-sm"
        showSearchButton={false}
        hideDatePrompt
      />

      {days > 0 && (
        <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-white/15 pt-4 text-sm">
          <span className="text-[var(--panel-muted)]">{t("totalLine", { days, price: pricePerDay })}</span>
          <span className="text-xl font-medium">
            <Money amount={total} />
          </span>
        </div>
      )}

      <p className="mt-3 text-sm text-[var(--panel-muted)]">{t("deliveryNote")}</p>

      <div className="mt-5 flex flex-col gap-3">
        <Button
          className="min-h-12 w-full rounded-none bg-[var(--accent)] text-[var(--on-accent)] hover:brightness-95 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:border disabled:border-white/20 disabled:bg-transparent disabled:text-[var(--panel-muted)] disabled:opacity-100"
          disabled={!canReserve || unavailable}
          onClick={handleReserve}
        >
          {unavailable ? t("unavailable") : t("request")}
        </Button>
        {!canReserve && !unavailable && (
          <p className="text-sm leading-5 text-[var(--panel-muted)]">
            {t(missingSelectionKey)}
          </p>
        )}
        <TrackedContactLink
          href="https://wa.me/212673524015"
          kind="whatsapp"
          uiLocation="vehicle_detail"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center border border-white/40 px-4 text-sm font-medium text-[var(--panel-ink)] hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--panel)]"
        >
          {t("whatsapp")}
        </TrackedContactLink>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[var(--panel-muted)]">{t("notice")}</p>
    </section>
  );
}
