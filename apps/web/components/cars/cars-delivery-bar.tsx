
"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { RentalDateField } from "@/components/home/rental-date-field";
import { RentalDateTimeModal } from "@/components/home/rental-date-time-modal";
import { RouteSelector } from "@/components/home/route-selector";
import { CityPicker } from "@/components/location/city-picker";

import {
  DELIVERY_CITIES,
  getDeliveryCity,
} from "@/lib/locations";

import type {
  DeliveryCitySlug,
  DeliveryType,
} from "@/lib/locations";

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

  const [dateField, setDateField] = useState<
    "pickup" | "return" | null
  >(null);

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
      formatDate(
        value,
        locale,
        hydrated ? BUSINESS_TIME_ZONE : "UTC",
      ),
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

    const city = getDeliveryCity(pickupCity)?.slug;

    if (city) {
      setSelectedCity(city);
    }

    setOpen(true);
  }

  function closeEditor() {
    setOpen(false);
    setDateField(null);
  }

  function handleCitySelect(slug: DeliveryCitySlug) {
    const cityOption = DELIVERY_CITIES.find(
      (option) => option.slug === slug,
    );

    setSelectedCity(slug);

    if (cityOption) {
      setDraft((current) => ({
        ...current,
        pickupCity: cityOption.searchValue,
      }));
    }
  }

  function handleDateChange(
    field: "pickup" | "return",
    value: string,
  ) {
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

  const invalidDates = Boolean(
    draft.pickupAt &&
      draft.returnAt &&
      new Date(draft.returnAt) <= new Date(draft.pickupAt),
  );

  const canApply = Boolean(
    draft.pickupCity &&
      draft.pickupAt &&
      draft.returnAt &&
      !invalidDates,
  );

  const fieldClassName = cn(
    "min-h-19 rounded-md border border-[#243041]",
    "bg-[#121926] px-3 py-3 text-[#F2F4F6]",
    "hover:border-[#35465C]",
    "focus-within:border-[#F28C28]",
  );

  return (
    <section className="overflow-hidden rounded-xl border border-[#243041] bg-[#05080D] text-[#F2F4F6] shadow-sm">

      {/* Summary header */}
      <div className="flex min-h-16 items-center justify-between gap-3 px-3 py-2 sm:px-6">
        <p className="min-w-0 text-sm text-[#9AA5B3]">
          <span className="me-2">{t("label")}</span>

          {hasSearch ? (
            <span className="font-medium text-[#F2F4F6]">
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
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center justify-center",
            "rounded-md border border-[#243041] px-4",
            "text-sm font-medium text-[#F2F4F6]",
            "transition-colors hover:bg-[#121926]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28]",
          )}
        >
          {open ? t("close") : hasSearch ? t("edit") : t("choose")}
        </button>
      </div>

      {/* Expandable editor */}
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
          <div className="space-y-5 border-t border-[#243041] px-4 py-5 sm:px-8">

            <div className="grid gap-5 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">

              {/* Location */}
              <div>
                <legend className="mb-3 text-sm font-medium text-[#F2F4F6]">
                  {routeTitle}
                </legend>

                <CityPicker
                  id="request-city"
                  value={selectedCity}
                  onChange={handleCitySelect}
                  className={cn(
                    "h-13 w-full rounded-md border border-[#243041]",
                    "bg-[#121926] px-3 text-base font-semibold text-[#F2F4F6]",
                    "hover:border-[#35465C]",
                    "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#F28C28]",
                  )}
                />

                <div className="mt-6 hidden min-[900px]:block">
                  <RouteSelector
                    variant="horizontal"
                    selectedCity={selectedCity}
                    onSelectCity={handleCitySelect}
                  />
                </div>
              </div>

              {/* Delivery and dates */}
              <div className="space-y-4">

                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-[#F2F4F6]">
                    {t("placeLabel")}
                  </legend>

                  <div className="flex overflow-hidden rounded-md border border-[#243041] bg-[#05080D]">
                    {(["airport", "address"] as const).map((value) => {
                      const active = draft.delivery === value;

                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setDraft((current) => ({
                              ...current,
                              delivery: value,
                            }))
                          }
                          className={cn(
                            "min-h-11 flex-1 px-3 text-sm font-medium transition-colors",
                            "first:border-e first:border-[#243041]",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F28C28]",
                            active
                              ? "bg-[#F28C28] text-[#0B1220]"
                              : "bg-transparent text-[#9AA5B3] hover:bg-[#121926] hover:text-[#F2F4F6]",
                          )}
                        >
                          {t(value)}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Rental dates */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <RentalDateField
                    label={t("start")}
                    value={draft.pickupAt}
                    placeholder={tHero("selectPickupDate")}
                    onClick={() => setDateField("pickup")}
                    className={fieldClassName}
                  />

                  <RentalDateField
                    label={t("end")}
                    value={draft.returnAt}
                    placeholder={tHero("selectReturnDate")}
                    onClick={() => setDateField("return")}
                    className={fieldClassName}
                    error={invalidDates}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex flex-col gap-4 border-t border-[#243041] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-[#9AA5B3]">
                {t("note")}
              </p>

              <button
                type="button"
                onClick={handleApply}
                disabled={!canApply}
                className={cn(
                  "inline-flex min-h-11 w-full shrink-0 items-center justify-center",
                  "rounded-md bg-[#F28C28] px-5 text-sm font-medium",
                  "text-[#0B1220] transition-colors",
                  "hover:bg-[#E77D18]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05080D]",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  "sm:w-auto",
                )}
              >
                {tSearch("applyChanges")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Date/time modal */}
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

function formatDate(
  value: string,
  locale: string,
  timeZone: string,
) {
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
  