"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getLocalePathname } from "@/lib/seo/alternates";

export type ReservationErrorKind = "missingCar" | "invalidDates" | "unavailable" | "network" | "submitFailed";

interface ReservationErrorProps {
  kind: ReservationErrorKind;
  availableFrom?: string | null;
  onRetry?: () => void;
}

export function ReservationError({ kind, availableFrom, onRetry }: ReservationErrorProps) {
  const t = useTranslations("reservation.errors");
  const locale = useLocale();

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertIcon />
      </div>
      <h1 className="text-xl font-semibold text-foreground">{t(`${kind}Title`)}</h1>
      <p className="mt-2 text-muted-foreground">
        {t(`${kind}Description`)}
        {kind === "unavailable" && availableFrom && (
          <> {t("unavailableFrom", { date: formatDate(availableFrom, locale) })}</>
        )}
      </p>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        {(kind === "invalidDates" || kind === "unavailable") && (
          <Link
            href={getLocalePathname(locale, "/cars")}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("changeDates")}
          </Link>
        )}

        {(kind === "network" || kind === "submitFailed") && onRetry && (
          <Button onClick={onRetry}>{t("tryAgain")}</Button>
        )}

        <Link
          href={getLocalePathname(locale, "/cars")}
          className="inline-flex items-center justify-center rounded-md border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t("backToCars")}
        </Link>
      </div>
    </div>
  );
}

function AlertIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 9v4M12 17h.01M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatDate(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
