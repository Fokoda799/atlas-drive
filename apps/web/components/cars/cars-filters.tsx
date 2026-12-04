"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FuelType, Transmission, CarsFilterState } from "@/lib/types";

interface CarsFiltersProps {
  filters: CarsFilterState;
  onChange: (next: CarsFilterState) => void;
  brandOptions: string[];
  fuelTypeOptions: FuelType[];
  seatOptions: number[];
  priceRange?: { min: number; max: number };
}

export function CarsFilters({
  filters,
  onChange,
  brandOptions,
  fuelTypeOptions,
  seatOptions,
  priceRange,
}: CarsFiltersProps) {
  const t = useTranslations("carsV2.filters");
  const tCar = useTranslations("carCard");
  const requestedBudget = filters.maxPrice
    ? Number(filters.maxPrice)
    : priceRange?.max;
  const selectedBudget = priceRange && requestedBudget !== undefined
    ? Math.min(priceRange.max, Math.max(priceRange.min, requestedBudget))
    : undefined;
  const transmissionOptions: { value: Transmission | null; label: string }[] = [
    { value: null, label: t("allMasc") },
    { value: "AUTOMATIC", label: t("auto") },
    { value: "MANUAL", label: t("manual") },
  ];

  return (
    <div className="grid gap-6 border-t border-border py-5 min-[900px]:grid-cols-2 min-[1100px]:grid-cols-4">
      <FilterGroup label={t("transmission")}>
        <div className="flex overflow-hidden rounded-md border border-border">
          {transmissionOptions.map((option) => (
            <button
              key={option.value ?? "all"}
              type="button"
              aria-pressed={filters.transmission === option.value}
              onClick={() =>
                onChange({ ...filters, transmission: option.value })
              }
              className="min-h-11 flex-1 border-e border-border px-2 text-sm text-foreground last:border-e-0 aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {option.label}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={t("seats")}>
        <div className="flex flex-wrap gap-2">
          <ChoiceButton
            label={t("all")}
            selected={filters.seats === null}
            onClick={() => onChange({ ...filters, seats: null })}
          />
          {seatOptions.map((count) => (
            <ChoiceButton
              key={count}
              label={tCar("seats", { count })}
              selected={filters.seats === count}
              onClick={() =>
                onChange({ ...filters, seats: filters.seats === count ? null : count })
              }
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={t("fuel")}>
        <div className="flex flex-wrap gap-2">
          <ChoiceButton
            label={t("all")}
            selected={filters.fuelType === null}
            onClick={() => onChange({ ...filters, fuelType: null })}
          />
          {fuelTypeOptions.map((fuelType) => (
            <ChoiceButton
              key={fuelType}
              label={tCar(`fuelType.${fuelType}`)}
              selected={filters.fuelType === fuelType}
              onClick={() =>
                onChange({
                  ...filters,
                  fuelType: filters.fuelType === fuelType ? null : fuelType,
                })
              }
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label={t("brand")}>
        <select
          value={filters.brand ?? ""}
          onChange={(event) =>
            onChange({ ...filters, brand: event.currentTarget.value || null })
          }
          className="min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="">{t("all")}</option>
          {brandOptions.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </FilterGroup>

      {priceRange && selectedBudget !== undefined && (
        <FilterGroup label={t("budget")} className="min-[900px]:col-span-2 min-[1100px]:col-span-4">
          <BudgetSlider
            key={filters.maxPrice}
            min={priceRange.min}
            value={selectedBudget}
            max={priceRange.max}
            onCommit={(value) =>
              onChange({
                ...filters,
                maxPrice: value >= priceRange.max ? "" : value.toString(),
              })
            }
          />
        </FilterGroup>
      )}
    </div>
  );
}

function BudgetSlider({
  value,
  min,
  max,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}) {
  const t = useTranslations("carsV2.filters");
  const [draft, setDraft] = useState(value);

  function commit() {
    onCommit(draft);
  }

  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4">
      <input
        type="range"
        min={min}
        max={max}
        step={50}
        value={draft}
        onChange={(event) => setDraft(Number(event.currentTarget.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        aria-label={t("budget")}
        className="min-h-11 w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
      <output className="text-sm font-medium text-foreground">
        {draft >= max ? t("budgetAll") : t("budgetUpTo", { price: draft })}
      </output>
    </div>
  );
}

function FilterGroup({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="mb-2 text-sm text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function ChoiceButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="min-h-11 rounded-md border border-border px-3 text-sm text-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {label}
    </button>
  );
}
