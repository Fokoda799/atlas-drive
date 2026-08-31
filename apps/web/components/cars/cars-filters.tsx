"use client";

import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { FuelType, Transmission, CarsFilterState, CarCategory } from "@/lib/types";

interface CarsFiltersProps {
  filters: CarsFilterState;
  onChange: (next: CarsFilterState) => void;
  onClear: () => void;
  brandOptions: string[];
  categoryOptions: CarCategory[];
  fuelTypeOptions: FuelType[];
  transmissionOptions: Transmission[];
  seatOptions: number[];
}

export function CarsFilters({
  filters,
  onChange,
  onClear,
  brandOptions,
  categoryOptions,
  fuelTypeOptions,
  transmissionOptions,
  seatOptions,
}: CarsFiltersProps) {
  const t = useTranslations("cars.filters");
  const tCard = useTranslations("carCard");

  function translationKey(value: string): string {
    return value.toLowerCase();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-foreground">{t("title")}</h2>
        <button
          type="button"
          onClick={onClear}
          className="rounded text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t("clear")}
        </button>
      </div>

      <FilterGroup label={t("brand")}>
        {brandOptions.map((brand) => (
          <CheckboxRow
            key={brand}
            label={brand}
            checked={filters.brand === brand}
            onChange={() => onChange({ ...filters, brand: filters.brand === brand ? null : brand })}
          />
        ))}
      </FilterGroup>

      <FilterGroup label={t("category")}>
        {categoryOptions.map((category) => (
          <CheckboxRow
            key={category}
            label={tCard(`category.${translationKey(category)}`)}
            checked={filters.category === category}
            onChange={() => onChange({ ...filters, category: filters.category === category ? null : category })}
          />
        ))}
      </FilterGroup>

      <FilterGroup label={t("fuelType")}>
        {fuelTypeOptions.map((fuel) => (
          <CheckboxRow
            key={fuel}
            label={tCard(`fuelType.${translationKey(fuel)}`)}
            checked={filters.fuelType === fuel}
            onChange={() => onChange({ ...filters, fuelType: filters.fuelType === fuel ? null : fuel })}
          />
        ))}
      </FilterGroup>

      <FilterGroup label={t("transmission")}>
        {transmissionOptions.map((transmission) => (
          <CheckboxRow
            key={transmission}
            label={tCard(`transmission.${translationKey(transmission)}`)}
            checked={filters.transmission === transmission}
            onChange={() =>
              onChange({
                ...filters,
                transmission: filters.transmission === transmission ? null : transmission,
              })
            }
          />
        ))}
      </FilterGroup>

      <FilterGroup label={t("seats")}>
        {seatOptions.map((count) => (
          <CheckboxRow
            key={count}
            label={tCard("seats", { count })}
            checked={filters.seats === count}
            onChange={() => onChange({ ...filters, seats: filters.seats === count ? null : count })}
          />
        ))}
      </FilterGroup>

      <FilterGroup label={t("minPrice")}>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={filters.minPrice}
          onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </FilterGroup>

      <FilterGroup label={t("maxPrice")}>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-foreground">{label}</h3>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function CheckboxRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
      {label}
    </label>
  );
}
