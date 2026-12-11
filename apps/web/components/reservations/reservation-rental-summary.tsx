"use client";

import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { RentalSearch, type RentalSearchState } from "@/components/home/rental-search";
import { calculateRentalDays, calculateEstimatedTotal } from "@/lib/reservation-pricing";
import { Money } from "@/components/currency/money";
import { DeliveryCitySlug } from "@/lib/locations";

interface ReservationRentalDetailsProps {
  pricePerDay: string;
  pickupLocation: DeliveryCitySlug | null;
  pickupAt: string;
  returnAt: string;
  onChangeLocation: (location: DeliveryCitySlug) => void;
  onChangePickupAt: (value: string) => void;
  onChangeReturnAt: (value: string) => void;
  onContinue: () => void;
  checkingAvailability: boolean;
  availabilityError: { availableFrom: string | null } | null;
}

export function ReservationRentalDetails({
  pricePerDay,
  pickupLocation,
  pickupAt,
  returnAt,
  onChangeLocation,
  onChangePickupAt,
  onChangeReturnAt,
  onContinue,
  checkingAvailability,
  availabilityError,
}: ReservationRentalDetailsProps) {
  const t = useTranslations("reservation.rentalDetails");
  const locale = useLocale();

  const days = calculateRentalDays(pickupAt, returnAt);
  const total = calculateEstimatedTotal(pricePerDay, days);
  const dateError = pickupAt && returnAt && days === 0 ? t("dateError") : null;
  const canContinue = Boolean(pickupLocation && pickupAt && returnAt && !dateError);

  function handleSearchChange(next: RentalSearchState) {
    if (next.pickupCity && next.pickupCity !== pickupLocation) {
      onChangeLocation(next.pickupCity);
    }
    if (next.pickupAt && next.pickupAt !== pickupAt) {
      onChangePickupAt(next.pickupAt);
    }
    if (next.returnAt && next.returnAt !== returnAt) {
      onChangeReturnAt(next.returnAt);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <div className="border-b border-border p-4">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{t("location")}</p>
        </div>

        <div>
          <RentalSearch
            variant="summary"
            value={{ pickupCity: pickupLocation || null, pickupAt, returnAt }}
            onChange={handleSearchChange}
            className="w-full md:w-full border-none bg-transparent shadow-none"
            locationClassName="text-sm"
            dateClassName="min-h-[76px] w-full bg-background text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            showSearchButton={false}
            hideDatePrompt={true}
          />
        </div>

        {dateError && (
          <p id="reservation-date-error" role="alert" className="border-t border-border px-4 py-3 text-sm text-destructive">
            {dateError}
          </p>
        )}

        {/* Compact recap, visible on every breakpoint — the full detailed
            breakdown lives in ReservationPriceSummary in the sidebar, but
            that sidebar is hidden below `lg:`, so mobile users still need
            *some* confirmation of what they just picked. */}
        {days > 0 && !dateError && (
          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-3 text-sm">
            <span className="text-muted-foreground">{t("duration")}: <span className="font-mono text-foreground">{days}</span></span>
            <span className="font-medium text-foreground">
              {t("estimatedTotal")} <span className="font-mono"><Money amount={total} /></span>
            </span>
          </div>
        )}
      </div>

      {availabilityError && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {t("unavailable")}
          {availabilityError.availableFrom && (
            <> {t("unavailableFrom", { date: formatDate(availabilityError.availableFrom, locale) })}</>
          )}
        </p>
      )}

      <Button
        className="w-full sm:w-auto"
        disabled={!canContinue || checkingAvailability}
        loading={checkingAvailability}
        onClick={onContinue}
      >
        {checkingAvailability ? t("checkingAvailability") : t("continue")}
      </Button>
    </div>
  );
}

function formatDate(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}
