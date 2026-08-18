"use client";

import { useTranslations } from "next-intl";

interface CarsPaginationProps {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function CarsPagination({ currentPage, totalPages, onChange }: CarsPaginationProps) {
  const t = useTranslations("cars.pagination");

  if (totalPages <= 1) return null;

  return (
    <nav aria-label={t("page", { current: currentPage, total: totalPages })} className="mt-10 flex items-center justify-center gap-4">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onChange(currentPage - 1)}
        className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ChevronIcon direction="prev" />
        {t("previous")}
      </button>

      <span className="text-sm text-muted-foreground">{t("page", { current: currentPage, total: totalPages })}</span>

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onChange(currentPage + 1)}
        className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {t("next")}
        <ChevronIcon direction="next" />
      </button>
    </nav>
  );
}

function ChevronIcon({ direction }: { direction: "prev" | "next" }) {
  // Rotate the same arrow 180° for RTL rather than swapping the SVG path per
  // locale — one shape, direction-aware via CSS.
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="rtl:rotate-180">
      {direction === "prev" ? (
        <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
