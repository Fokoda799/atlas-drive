"use client";

import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/select";

export type SortOption = "recommended" | "priceLow" | "priceHigh" | "newest";

interface CarsSortProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export function CarsSort({ value, onChange }: CarsSortProps) {
  const t = useTranslations("cars.sort");

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="cars-sort" className="text-sm font-medium text-muted-foreground">
        {t("label")}
      </label>
      <Select
        id="cars-sort"
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="w-auto"
      >
        <option value="recommended">{t("recommended")}</option>
        <option value="priceLow">{t("priceLow")}</option>
        <option value="priceHigh">{t("priceHigh")}</option>
        <option value="newest">{t("newest")}</option>
      </Select>
    </div>
  );
}
