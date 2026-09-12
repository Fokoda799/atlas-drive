"use client";

import { useEffect, useMemo, useRef } from "react";
import { MOROCCO_LOCATIONS } from "@/lib/mock-data";
import { useTranslations, useLocale } from "next-intl";
import { cn } from "@/lib/utils";

interface LocationSelectorProps {
  query: string;
  onSelect: (pickupCity: string) => void;
  onClose: () => void;
}

export function LocationSelector({
  query,
  onSelect,
  onClose,
}: LocationSelectorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const t = useTranslations("hero");
  const locale = useLocale();
  const isRTL = locale === "ar";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      return MOROCCO_LOCATIONS;
    }

    return MOROCCO_LOCATIONS.filter((pickupCity) =>
      pickupCity.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      role="listbox"
      aria-label={t("availableLocations")}
      className="absolute left-0 right-0 top-full z-50 mt-2 rounded-xl border border-border bg-surface p-2 shadow-xl"
    >
      <p
        className={cn(
          "px-3 py-2 text-xs font-medium text-muted-foreground",
          locale === "ar" ? "text-right" : "text-left"
        )}
      >
        {query.trim()
          ? t("matchingLocations")
          : t("popularLocations")}
      </p>

      <ul className="max-h-60 overflow-y-auto">
        {filtered.length === 0 ? (
          <li className="px-3 py-4 text-sm text-muted-foreground">
            {t("noMatchingLocations")}
          </li>
        ) : (
          filtered.map((pickupCity) => (
            <li key={pickupCity}>
              <button
                type="button"
                role="option"
                onClick={() => onSelect(pickupCity)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                  isRTL ? "text-right" : "text-left"
                )}
              >
                <span
                  aria-hidden="true"
                  className="text-base"
                >
                  📍
                </span>

                <span>{pickupCity}</span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
