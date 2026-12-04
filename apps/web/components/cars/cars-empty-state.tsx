"use client";

import { useTranslations } from "next-intl";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";

interface CarsEmptyStateProps {
  onClear: () => void;
}

export function CarsEmptyState({ onClear }: CarsEmptyStateProps) {
  const t = useTranslations("carsV2.empty");

  return (
    <article className="flex flex-col items-start gap-4 border border-dashed border-border px-6 py-12 sm:px-8 sm:py-14">
      <h3 className="text-2xl font-semibold tracking-tight text-foreground">{t("title")}</h3>
      <p className="max-w-[50ch] text-base text-muted-foreground">{t("text")}</p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t("clear")}
        </button>
        <TrackedContactLink
          href="https://wa.me/212673524015"
          kind="whatsapp"
          uiLocation="other"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-foreground px-5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t("whatsapp")}
        </TrackedContactLink>
      </div>
    </article>
  );
}
