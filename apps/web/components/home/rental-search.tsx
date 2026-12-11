
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RentalDateField } from "@/components/home/rental-date-field";
import { RentalDateTimeModal } from "@/components/home/rental-date-time-modal";
import { CityPicker } from "../location/city-picker";

import { cn } from "@/lib/utils";
import { analytics } from "@/lib/analytics";
import { AnalyticsUiLocation } from "@/lib/analytics/events";
import { getLocalePathname } from "@/lib/seo/alternates";
import type { DeliveryCitySlug } from "@/lib/locations";

export interface RentalSearchState {
  pickupCity: DeliveryCitySlug | null;
  pickupAt: string;
  returnAt: string;
}

export interface RentalSearchProps {
  value?: Partial<RentalSearchState>;
  onChange?: (state: RentalSearchState) => void;
  variant?: "hero" | "summary";
  className?: string;
  locationClassName?: string;
  dateClassName?: string;
  buttonClassName?: string;
  showSearchButton?: boolean;
  hideDatePrompt?: boolean;
  uiLocation?: AnalyticsUiLocation;
}

type DateField = "pickup" | "return";

export function RentalSearch({
  value,
  onChange,
  variant = "hero",
  className,
  locationClassName,
  dateClassName,
  buttonClassName,
  showSearchButton = true,
  hideDatePrompt = false,
  uiLocation = "other",
}: RentalSearchProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("hero");

  const [state, setState] = useState<RentalSearchState>({
    pickupCity: value?.pickupCity ?? null,
    pickupAt: value?.pickupAt ?? "",
    returnAt: value?.returnAt ?? "",
  });

  const [datePicker, setDatePicker] = useState<DateField | null>(null);

  // Synchronize with external state
  useEffect(() => {
    if (!value) return;

    setState({
      pickupCity: value.pickupCity ?? null,
      pickupAt: value.pickupAt ?? "",
      returnAt: value.returnAt ?? "",
    });
  }, [value?.pickupCity, value?.pickupAt, value?.returnAt]);

  function updateState(next: Partial<RentalSearchState>) {
    const updated = {
      ...state,
      ...next,
    };

    setState(updated);
    onChange?.(updated);
  }

  function handleLocationSelect(city: DeliveryCitySlug) {
    updateState({
      pickupCity: city,
    });
  }

  function openDatePicker(field: DateField) {
    setDatePicker(field);
  }

  function closeDatePicker() {
    setDatePicker(null);
  }

  function handleDateChange(field: DateField, value: string) {
    if (field === "pickup") {
      updateState({
        pickupAt: value,
      });
      return;
    }

    updateState({
      returnAt: value,
    });
  }

  function handleSearch() {
    if (!state.pickupCity || !state.pickupAt || !state.returnAt) {
      return;
    }

    const params = new URLSearchParams({
      pickupCity: state.pickupCity,
      pickupAt: state.pickupAt,
      returnAt: state.returnAt,
    });

    analytics.search({
      search_term: "cars",
      pickup_city: state.pickupCity,
      pickup_at: state.pickupAt,
      return_at: state.returnAt,
      ui_location: uiLocation,
    });

    router.push(
      getLocalePathname(locale, `/cars?${params.toString()}`)
    );
  }

  const validDates =
    state.pickupAt &&
    state.returnAt &&
    new Date(state.returnAt) > new Date(state.pickupAt);

  const canSearch = Boolean(
    state.pickupCity &&
      state.pickupAt &&
      state.returnAt &&
      validDates
  );

  return (
    <>
      <div
        className={cn(
          "relative rounded-2xl bg-surface/95 shadow-2xl backdrop-blur",
          className
        )}
      >
        {/* Pickup location */}
        <div className="p-4">
          <CityPicker
            id="rental-pickup-city"
            value={state.pickupCity}
            onChange={handleLocationSelect}
            className={cn(
              "h-13 w-full rounded-[6px] border-[1.5px] border-border bg-surface px-3 text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary",
              locationClassName
            )}
          />
        </div>

        {/* Rental dates */}
        {state.pickupCity && (
          <div className="border-t border-border">
            {!hideDatePrompt && (
              <div className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <CalendarDays
                    size={15}
                    className="text-primary"
                  />

                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("selectDates")}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2">
              <RentalDateField
                label={t("pickupDate")}
                value={state.pickupAt}
                placeholder={t("selectPickupDate")}
                className={dateClassName}
                onClick={() => openDatePicker("pickup")}
              />

              <RentalDateField
                label={t("returnDate")}
                value={state.returnAt}
                placeholder={t("selectReturnDate")}
                className={cn(
                  "border-t border-border sm:border-s",
                  dateClassName
                )}
                error={Boolean(
                  state.pickupAt &&
                    state.returnAt &&
                    !validDates
                )}
                onClick={() => openDatePicker("return")}
              />
            </div>

            {/* Search button */}
            {showSearchButton && (
              <div className="border-t border-border p-4">
                <Button
                  className={cn("w-full", buttonClassName)}
                  disabled={!canSearch}
                  onClick={handleSearch}
                >
                  {t("searchButton")}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Date/time modal */}
      {datePicker && (
        <RentalDateTimeModal
          field={datePicker}
          pickupAt={state.pickupAt}
          returnAt={state.returnAt}
          locale={locale}
          onChange={handleDateChange}
          onClose={closeDatePicker}
        />
      )}
    </>
  );
}

