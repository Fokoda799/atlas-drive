
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FuelType, Transmission, CarsFilterState } from "@/lib/types";
import { Select } from "../ui/select";

interface CarsFiltersProps {
  filters: CarsFilterState;
  onChange: (next: CarsFilterState) => void;
  brandOptions: string[];
  fuelTypeOptions: FuelType[];
  seatOptions: number[];
  priceRange?: { min: number; max: number };
}

const segmentClass =
  "flex min-h-11 flex-1 items-center justify-center whitespace-nowrap border-e border-border px-3 text-sm font-medium text-foreground transition-colors last:border-e-0 hover:bg-muted aria-pressed:bg-[#0c1220] aria-pressed:text-white focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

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

  const selectedBudget =
    priceRange && requestedBudget !== undefined
      ? Math.min(priceRange.max, Math.max(priceRange.min, requestedBudget))
      : undefined;

  const transmissionOptions: {
    value: Transmission | null;
    label: string;
  }[] = [
    { value: null, label: t("allMasc") },
    { value: "AUTOMATIC", label: t("auto") },
    { value: "MANUAL", label: t("manual") },
  ];

  return (
    <div className="grid gap-x-8 gap-y-6 border-t border-border py-5 min-[900px]:grid-cols-2 min-[1100px]:grid-cols-4">
      {/* Transmission */}
      <FilterGroup label={t("transmission")}>
        <SegmentedControl>
          {transmissionOptions.map((option) => (
            <Segment
              key={option.value ?? "all"}
              label={option.label}
              selected={filters.transmission === option.value}
              onClick={() =>
                onChange({ ...filters, transmission: option.value })
              }
            />
          ))}
        </SegmentedControl>
      </FilterGroup>

      {/* Seats */}
      <FilterGroup label={t("seats")}>
        <SegmentedControl>
          <Segment
            label={t("all")}
            selected={filters.seats === null}
            onClick={() => onChange({ ...filters, seats: null })}
          />

          {seatOptions.map((count) => (
            <Segment
              key={count}
              label={tCar("seats", { count })}
              selected={filters.seats === count}
              onClick={() =>
                onChange({
                  ...filters,
                  seats: filters.seats === count ? null : count,
                })
              }
            />
          ))}
        </SegmentedControl>
      </FilterGroup>

      {/* Fuel */}
      <FilterGroup label={t("fuel")}>
        <SegmentedControl>
          <Segment
            label={t("all")}
            selected={filters.fuelType === null}
            onClick={() => onChange({ ...filters, fuelType: null })}
          />

          {fuelTypeOptions.map((fuelType) => (
            <Segment
              key={fuelType}
              label={tCar(`fuelType.${fuelType}`)}
              selected={filters.fuelType === fuelType}
              onClick={() =>
                onChange({
                  ...filters,
                  fuelType:
                    filters.fuelType === fuelType ? null : fuelType,
                })
              }
            />
          ))}
        </SegmentedControl>
      </FilterGroup>

      {/* Brand — preserved */}
      <FilterGroup label={t("brand")}>
        <Select
          value={filters.brand ?? ""}
          onChange={(event) =>
            onChange({
              ...filters,
              brand: event.currentTarget.value || null,
            })
          }
          className="min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="">{t("all")}</option>
          {brandOptions.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </Select>
      </FilterGroup>

      {/* Budget */}
      {priceRange && selectedBudget !== undefined && (
        <FilterGroup
          label={t("budget")}
          className="min-[900px]:col-span-2 min-[1100px]:col-span-4"
        >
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

function SegmentedControl({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full overflow-hidden rounded-md border border-border bg-background">
      {children}
    </div>
  );
}

function Segment({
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
      className={segmentClass}
    >
      {label}
    </button>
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
        className="h-11 w-full cursor-pointer accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />

      <output className="min-w-24 text-end text-xl font-semibold text-foreground">
        {draft >= max
          ? t("budgetAll")
          : t("budgetUpTo", { price: draft })}
      </output>
    </div>
  );
}

function FilterGroup({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="mb-3 text-base font-medium text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}
