"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { ReservationCar } from "@/lib/types";
import { calculateRentalDays, calculateEstimatedTotal } from "@/lib/reservation-pricing";
import { Money } from "@/components/currency/money";

interface ReservationPriceSummaryProps {
  car: ReservationCar;
  pickupLocation: string;
  pickupAt: string;
  returnAt: string;
}

export function ReservationPriceSummary({ car, pickupLocation, pickupAt, returnAt }: ReservationPriceSummaryProps) {
  const t = useTranslations("reservation.summary");
  const locale = useLocale();
  const days = calculateRentalDays(pickupAt, returnAt);
  const total = calculateEstimatedTotal(car.pricePerDay, days);
  const image = car.images[0];

  return (
    <Card className="border-0 bg-transparent shadow-none">
      <CardContent className="space-y-4 p-0">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
          <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
            {image && (
              <Image src={image.url} alt={`${car.brand} ${car.model}`} fill className="object-cover" sizes="80px" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {car.brand} {car.model}
            </p>
            <p className="text-xs text-muted-foreground">
              <Money amount={car.pricePerDay} /> {t("perDay")}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-[0.12em]">Trip</span>
          </div>

          {pickupLocation && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{t("location")}</span>
              <span className="max-w-[150px] text-right text-foreground">{pickupLocation}</span>
            </div>
          )}
          {pickupAt && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{t("pickup")}</span>
              <span className="text-right text-foreground">{formatDateTime(pickupAt, locale)}</span>
            </div>
          )}
          {returnAt && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{t("return")}</span>
              <span className="text-right text-foreground">{formatDateTime(returnAt, locale)}</span>
            </div>
          )}
        </div>

        {days > 0 && (
          <div className="space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{t("days", { count: days })}</span>
              <span className="font-mono text-foreground">{days}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 text-base font-semibold text-foreground">
              <span>{t("total")}</span>
              <span className="font-mono"><Money amount={total} /></span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function formatDateTime(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
