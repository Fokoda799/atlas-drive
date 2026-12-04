"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { RentalDateField } from "@/components/home/rental-date-field";
import { RentalDateTimeModal } from "@/components/home/rental-date-time-modal";
import { RouteSelector } from "@/components/home/route-selector";
import { CityPicker } from "@/components/location/city-picker";
import { DELIVERY_CITIES, getDeliveryCity } from "@/lib/locations";
import type { DeliveryCitySlug, DeliveryType } from "@/lib/locations";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

const BUSINESS_TIME_ZONE = "Africa/Casablanca";

interface CarsDeliveryBarProps {
  pickupCity?: string;
  pickupAt?: string;
  returnAt?: string;
  delivery?: DeliveryType;
  onApply: (value: {
    pickupCity: string;
    pickupAt: string;
    returnAt: string;
    delivery: DeliveryType;
  }) => void;
}

export function CarsDeliveryBar({
  pickupCity = "",
  pickupAt = "",
  returnAt = "",
  delivery,
  onApply,
}: CarsDeliveryBarProps) {
  const t = useTranslations("carsV2.delivery");
  const tHero = useTranslations("hero");
  const tSearch = useTranslations("cars.searchSummary");
  const routeTitle = useTranslations("hero")("routeTitle");
  const locale = useLocale();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [dateField, setDateField] = useState<"pickup" | "return" | null>(null);
  const [draft, setDraft] = useState({
    pickupCity,
    pickupAt,
    returnAt,
    delivery: delivery ?? ("address" as DeliveryType),
  });
  const initialCity = getDeliveryCity(draft.pickupCity)?.slug ?? null;
  const [selectedCity, setSelectedCity] = useState<DeliveryCitySlug>(
    initialCity ?? DELIVERY_CITIES[2].slug,
  );

  const hasSearch = Boolean(pickupCity || pickupAt || returnAt);
  const dates = [pickupAt, returnAt]
    .filter(Boolean)
    .map((value) =>
      formatDate(value, locale, hydrated ? BUSINESS_TIME_ZONE : "UTC"),
    )
    .join(" – ");
  const summary = hasSearch
    ? t(delivery === "airport" ? "summaryAirport" : "summaryAddress", {
        city: pickupCity || "—",
        dates: dates || "—",
      })
    : null;

  function openEditor() {
    setDraft({
      pickupCity,
      pickupAt,
      returnAt,
      delivery: delivery ?? "address",
    });
    setOpen(true);
  }

  function closeEditor() {
    setOpen(false);
    setDateField(null);
  }

  function handleCitySelect(slug: DeliveryCitySlug) {
    const cityOption = DELIVERY_CITIES.find((option) => option.slug === slug);
    if (cityOption) setDraft((current) => ({ ...current, pickupCity: cityOption.searchValue }));
  }

  function handleDateChange(field: "pickup" | "return", value: string) {
    setDraft((current) => ({
      ...current,
      [field === "pickup" ? "pickupAt" : "returnAt"]: value,
    }));
  }

  function handleApply() {
    onApply({
      pickupCity: draft.pickupCity,
      pickupAt: draft.pickupAt,
      returnAt: draft.returnAt,
      delivery: draft.delivery,
    });
    closeEditor();
  }

  return (
    <section className="rounded-lg border border-border bg-secondary text-secondary-foreground">
      <div className="flex min-h-16 items-center justify-between gap-3 px-3 py-2 sm:px-6">
        <p className="min-w-0 text-sm text-panel-muted">
          <span className="me-2">{t("label")}</span>
          {hasSearch ? (
            <span className="font-medium text-secondary-foreground">
              {summary}
            </span>
          ) : (
            <span>{t("chooseText")}</span>
          )}
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="cars-delivery-panel"
          onClick={open ? closeEditor : openEditor}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-secondary-foreground px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {open ? t("close") : hasSearch ? t("edit") : t("choose")}
        </button>
      </div>

      <div
        id="cars-delivery-panel"
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-5 border-t border-border px-4 py-5 sm:px-8">
            <div className="grid gap-5 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
              <div className="">
                <legend className="mb-3 text-sm font-medium text-secondary-foreground">
                  {routeTitle}
                </legend>
                <CityPicker
                  id="request-city"
                  value={selectedCity}
                  onChange={setSelectedCity}
                  className="h-13 w-full rounded-[6px] border-[1.5px] border-border bg-surface px-3 text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary"
                />
                <div className="mt-6 hidden min-[900px]:block">
                  <RouteSelector
                      variant="horizontal"
                      selectedCity={selectedCity}
                      onSelectCity={setSelectedCity}
                    />
                </div>
              </div>

              <div className="space-y-4">
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-secondary-foreground">
                    {t("placeLabel")}
                  </legend>
                  <div className="flex overflow-hidden rounded-md border border-border">
                    {(["airport", "address"] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={draft.delivery === value}
                        onClick={() => setDraft((current) => ({ ...current, delivery: value }))}
                        className="min-h-11 flex-1 px-3 text-sm text-secondary-foreground first:border-e first:border-border aria-pressed:bg-secondary-foreground aria-pressed:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {t(value)}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <RentalDateField
                    label={t("start")}
                    value={draft.pickupAt}
                    placeholder={tHero("selectPickupDate")}
                    onClick={() => setDateField("pickup")}
                    className="min-h-19 rounded-md border border-border bg-background px-3 py-3"
                  />
                  <RentalDateField
                    label={t("end")}
                    value={draft.returnAt}
                    placeholder={tHero("selectReturnDate")}
                    onClick={() => setDateField("return")}
                    className="min-h-19 rounded-md border border-border bg-background px-3 py-3"
                    error={Boolean(
                      draft.pickupAt &&
                        draft.returnAt &&
                        new Date(draft.returnAt) <= new Date(draft.pickupAt),
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="felx md:flex md:justify-between md:items-end mt-10">
              <p className="text-[10px] md:text-sm text-panel-muted">{t("note")}</p>
              <button
                type="button"
                onClick={handleApply}
                disabled={
                  !draft.pickupCity ||
                  !draft.pickupAt ||
                  !draft.returnAt ||
                  new Date(draft.returnAt) <= new Date(draft.pickupAt)
                }
                className="inline-flex min-h-11 mt-5 mx-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tSearch("applyChanges")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {dateField && (
        <RentalDateTimeModal
          field={dateField}
          pickupAt={draft.pickupAt}
          returnAt={draft.returnAt}
          locale={locale}
          onChange={handleDateChange}
          onClose={() => setDateField(null)}
        />
      )}
    </section>
  );
}

function formatDate(value: string, locale: string, timeZone: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(date);
}
