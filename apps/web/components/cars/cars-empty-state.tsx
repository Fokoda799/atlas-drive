"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface CarsEmptyStateProps {
  onClear: () => void;
}

export function CarsEmptyState({ onClear }: CarsEmptyStateProps) {
  const t = useTranslations("cars.empty");

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
      <span aria-hidden="true" className="text-4xl">🚗</span>
      <h3 className="text-lg font-semibold text-foreground">{t("title")}</h3>
      <p className="max-w-sm text-sm text-muted-foreground">{t("description")}</p>
      <Button variant="outline" onClick={onClear} className="mt-2">
        {t("clear")}
      </Button>
    </div>
  );
}
