"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { ReservationCar } from "@/lib/types";
import { calculateRentalDays, calculateEstimatedTotal } from "@/lib/reservation-pricing";
import { Money } from "@/components/currency/money";
import { getLocalePathname } from "@/lib/seo/alternates";

interface ReservationSuccessProps {
  referenceNumber: string;
  car: ReservationCar;
  pickupLocation: string;
  pickupAt: string;
  returnAt: string;
}

export function ReservationSuccess({ referenceNumber, car, pickupLocation, pickupAt, returnAt }: ReservationSuccessProps) {
  const t = useTranslations("reservation.success");
  const locale = useLocale();
  const days = calculateRentalDays(pickupAt, returnAt);
  const total = calculateEstimatedTotal(car.pricePerDay, days);

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
        <CheckIcon />
      </div>
      <h1 className="text-2xl font-bold text-foreground">{t("heading")}</h1>
      <p className="mt-2 text-muted-foreground">{t("message")}</p>

      <Card className="mt-6 text-start">
        <CardContent className="space-y-2 text-sm">
          <Row label={t("referenceLabel")} value={referenceNumber} mono />
          <Row label={t("vehicleLabel")} value={`${car.brand} ${car.model}`} />
          <Row label={t("locationLabel")} value={pickupLocation} />
          <Row label={t("pickupLabel")} value={formatDateTime(pickupAt, locale)} />
          <Row label={t("returnLabel")} value={formatDateTime(returnAt, locale)} />
          <Row label={t("totalLabel")} value={<Money amount={total} />} mono />
        </CardContent>
      </Card>

      <p className="mt-4 text-sm text-muted-foreground">{t("pendingNote")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{t("contact")}</p>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={getLocalePathname(locale, "/cars")}
          className="inline-flex items-center justify-center rounded-md border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t("backToCars")}
        </Link>
        {/* Placeholder route — no reservation-detail page exists yet. */}
        {/* <Link
          href={getLocalePathname(locale, `/reservations/${reference}`)}
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t("viewReservation")}
        </Link> */}
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono text-foreground" : "font-medium text-foreground"}>{value}</span>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 13l4.5 4.5L19 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
