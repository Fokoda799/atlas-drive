"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RentalSearch } from "@/components/home/rental-search";
import { X } from "lucide-react";

interface CarsSearchSummaryProps {
  pickupCity: string | null;
  pickupAt: string | null;
  returnAt: string | null;
}

export function CarsSearchSummary({ pickupCity, pickupAt, returnAt }: CarsSearchSummaryProps) {
  const t = useTranslations("cars.searchSummary");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState({
    pickupCity: pickupCity ?? "",
    pickupAt: pickupAt ?? "",
    returnAt: returnAt ?? "",
  });

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    setDraft({
      pickupCity: pickupCity ?? "",
      pickupAt: pickupAt ?? "",
      returnAt: returnAt ?? "",
    });
  }, [pickupCity, pickupAt, returnAt]);

  if (!pickupCity && !pickupAt && !returnAt) return null;

  function handleApply() {
    const params = new URLSearchParams(searchParams.toString());

    if (draft.pickupCity) {
      params.set("pickupCity", draft.pickupCity);
    } else {
      params.delete("pickupCity");
    }

    if (draft.pickupAt) {
      params.set("pickupAt", draft.pickupAt);
    } else {
      params.delete("pickupAt");
    }

    if (draft.returnAt) {
      params.set("returnAt", draft.returnAt);
    } else {
      params.delete("returnAt");
    }

    params.delete("page");

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    setIsOpen(false);
  }

  return (
    <>
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground">
          {pickupCity && (
            <span className="text-muted-foreground">
              {t("pickupCity")}: <span className="text-foreground">{pickupCity}</span>
            </span>
          )}
          {pickupAt && (
            <span className="text-muted-foreground">
              {t("pickup")}: <span className="text-foreground">{formatDateTime(pickupAt, locale)}</span>
            </span>
          )}
          {returnAt && (
            <span className="text-muted-foreground">
              {t("return")}: <span className="text-foreground">{formatDateTime(returnAt, locale)}</span>
            </span>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
          {t("edit")}
        </Button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          aria-modal="true"
          role="dialog"
          aria-labelledby="edit-search-heading"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-secondary/50 backdrop-blur-[2px]"
          />

          {/* Modal */}
          <div
            className="
              relative z-10
              flex w-[calc(100%-2rem)]
              max-w-2xl
              max-h-[calc(100dvh-2rem)]
              flex-col
              overflow-hidden
              rounded-3xl
              border border-border
              bg-surface
              shadow-2xl
            "
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {t("edit")}
                </p>

                <h2
                  id="edit-search-heading"
                  className="mt-1 text-lg font-semibold text-foreground sm:text-xl"
                >
                  {t("updateRentalDetails")}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="
                  shrink-0 rounded-full p-2
                  text-muted-foreground
                  transition-colors
                  hover:bg-muted
                  hover:text-foreground
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-primary
                "
                aria-label={t("close")}
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
              <RentalSearch
                variant="summary"
                value={draft}
                onChange={(next) =>
                  setDraft({
                    pickupCity: next.pickupCity ?? "",
                    pickupAt: next.pickupAt ?? "",
                    returnAt: next.returnAt ?? "",
                  })
                }
                className="w-full rounded-2xl border border-border bg-background shadow-none"
                locationClassName="text-sm"
                dateClassName="min-h-[84px] w-full bg-background text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                showSearchButton={false}
                hideDatePrompt={false}
              />
            </div>

            {/* Footer */}
            <div
              className="
                flex shrink-0 flex-col-reverse gap-3
                border-t border-border
                bg-surface
                px-5 py-4
                sm:flex-row sm:items-center sm:justify-end sm:px-6
              "
            >
              <Button
                type="button"
                className="w-full sm:w-auto"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                {t("cancel")}
              </Button>

              <Button
                type="button"
                className="w-full sm:w-auto"
                onClick={handleApply}
                disabled={
                  !draft.pickupCity ||
                  !draft.pickupAt ||
                  !draft.returnAt
                }
              >
                {t("applyChanges")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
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
