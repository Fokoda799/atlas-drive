"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CarsDeliveryBar } from "@/components/cars/cars-delivery-bar";
import { CarsFilters } from "@/components/cars/cars-filters";
import { CarsSort, SortOption } from "@/components/cars/cars-sort";
import { CarsGrid } from "@/components/cars/cars-grid";
import { CarsEmptyState } from "@/components/cars/cars-empty-state";
import { CarsPagination } from "@/components/cars/cars-pagination";
import { CarCardSkeletonGrid } from "@/components/cars/car-skeleton";
import {
  CarCategory,
  CarsFilterState,
  CarsFiltersOptions,
  CarsMeta,
  FuelType,
  PublicCarDto,
  Transmission,
} from "@/lib/types";
import type { DeliveryType } from "@/lib/locations";
import { FilterIcon } from "lucide-react";

interface CarsPageProps {
  cars: PublicCarDto[];
  meta: CarsMeta;
  filterOptions: CarsFiltersOptions;
  delivery?: DeliveryType;
}

const SORT_OPTIONS: SortOption[] = ["recommended", "priceLow", "priceHigh", "newest"];

export function CarsPage({
  cars,
  meta,
  filterOptions,
  delivery,
}: CarsPageProps) {
  const t = useTranslations("cars");
  const tV2 = useTranslations("carsV2");
  const tFilters = useTranslations("carsV2.filters");
  const tHero = useTranslations("hero");
  const tCar = useTranslations("carCard");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, startTransition] = useTransition();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters: CarsFilterState = {
    brand: searchParams.get("brand"),
    category: searchParams.get("category") as CarCategory | null,
    fuelType: searchParams.get("fuelType") as FuelType | null,
    transmission: searchParams.get("transmission") as Transmission | null,
    seats: searchParams.has("seats")
      ? Number(searchParams.get("seats"))
      : null,
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
  };
  const sortValue = searchParams.get("sort") ?? "recommended";
  const sort = SORT_OPTIONS.includes(sortValue as SortOption)
    ? (sortValue as SortOption)
    : "recommended";

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }

    if (updates.page === undefined) params.delete("page");
    const query = params.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  function updateFilters(next: CarsFilterState) {
    updateParams({
      brand: next.brand,
      category: next.category,
      fuelType: next.fuelType,
      transmission: next.transmission,
      seats: next.seats?.toString() ?? null,
      minPrice: next.minPrice || null,
      maxPrice: next.maxPrice || null,
    });
  }

  function clearFilters() {
    updateParams({
      brand: null,
      category: null,
      fuelType: null,
      transmission: null,
      seats: null,
      minPrice: null,
      maxPrice: null,
    });
  }

  function applyDelivery(value: {
    pickupCity: string;
    pickupAt: string;
    returnAt: string;
    delivery: DeliveryType;
  }) {
    updateParams({
      pickupCity: value.pickupCity,
      pickupAt: value.pickupAt,
      returnAt: value.returnAt,
      delivery: value.delivery,
    });
  }

  const activeFilters: { key: string; label: string }[] = [];
  if (filters.category) {
    activeFilters.push({
      key: "category",
      label: tHero(`carCategories.${filters.category}`),
    });
  }
  if (filters.transmission) {
    activeFilters.push({
      key: "transmission",
      label: tCar(`transmission.${filters.transmission}`),
    });
  }
  if (filters.seats !== null) {
    activeFilters.push({
      key: "seats",
      label: tCar("seats", { count: filters.seats }),
    });
  }
  if (filters.fuelType) {
    activeFilters.push({
      key: "fuelType",
      label: tCar(`fuelType.${filters.fuelType}`),
    });
  }
  if (filters.brand) activeFilters.push({ key: "brand", label: filters.brand });
  if (filters.minPrice) {
    activeFilters.push({
      key: "minPrice",
      label: `${t("filters.minPrice")}: ${filters.minPrice}`,
    });
  }
  if (filters.maxPrice) {
    activeFilters.push({
      key: "maxPrice",
      label: tFilters("budgetUpTo", { price: filters.maxPrice }),
    });
  }

  const deliveryKey = [
    searchParams.get("pickupCity") ?? "",
    searchParams.get("pickupAt") ?? "",
    searchParams.get("returnAt") ?? "",
    delivery ?? "",
  ].join("|");

  return (
    <div className="mx-auto max-w-325 px-5 pb-12 pt-6 sm:px-10">
      <header className="pb-5">
        <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-tight tracking-tight text-foreground">
          {t("title")}.
        </h1>
      </header>

      <div className="mb-5">
        <CarsDeliveryBar
          key={deliveryKey}
          pickupCity={searchParams.get("pickupCity") ?? ""}
          pickupAt={searchParams.get("pickupAt") ?? ""}
          returnAt={searchParams.get("returnAt") ?? ""}
          delivery={delivery}
          onApply={applyDelivery}
        />
      </div>

      <section aria-label={tHero("carTypeLabel")} className="pb-5">
        <div className="grid w-full grid-flow-col auto-cols-[minmax(8rem,1fr)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain border-s border-t border-border">
          <CategoryTile
            label={tFilters("allCategories")}
            selected={!filters.category}
            onClick={() => updateParams({ category: null })}
          />

          {filterOptions.categories.map((category) => (
            <CategoryTile
              key={category}
              label={tHero(`carCategories.${category}`)}
              selected={filters.category === category}
              onClick={() =>
                updateParams({
                  category: filters.category === category ? null : category,
                })
              }
            />
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="cars-filter-panel"
            onClick={() => setFiltersOpen((open) => !open)}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-foreground px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <FilterIcon className="h-4 w-4" />
            {activeFilters.length > 0
              ? tFilters("buttonCount", { count: activeFilters.length })
              : tFilters("button")}
          </button>
          <p aria-live="polite" className="text-sm font-medium text-foreground">
            {t("results.available", { count: meta.total })}
          </p>
        </div>
        <CarsSort
          value={sort}
          onChange={(value) => updateParams({ sort: value === "recommended" ? null : value })}
        />
      </div>

      <div id="cars-filter-panel" hidden={!filtersOpen} className="border-b border-border">
        <CarsFilters
          filters={filters}
          onChange={updateFilters}
          brandOptions={filterOptions.brands}
          fuelTypeOptions={filterOptions.fuelTypes}
          seatOptions={filterOptions.seats}
          priceRange={filterOptions.priceRange}
        />
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-3">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              aria-label={tFilters("removeFilter", { label: filter.label })}
              onClick={() => updateParams({ [filter.key]: null })}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-3 text-sm text-foreground hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {filter.label}
              <span aria-hidden="true">×</span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="min-h-11 px-2 text-sm text-foreground underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {tFilters("clearAll")}
          </button>
        </div>
      )}

      <section
        id="cars-results"
        aria-labelledby="cars-list-heading"
        className="scroll-mt-24 pt-2"
      >
        <h2 id="cars-list-heading" className="sr-only">
          {tV2("listLabel")}
        </h2>
        {isLoading ? (
          <CarCardSkeletonGrid count={9} />
        ) : meta.total === 0 ? (
          <CarsEmptyState onClear={clearFilters} />
        ) : (
          <CarsGrid
            cars={cars}
            pickupAt={searchParams.get("pickupAt")}
            returnAt={searchParams.get("returnAt")}
            pickupCity={searchParams.get("pickupCity")}
            delivery={delivery}
          />
        )}
      </section>

      {meta.total > meta.limit && meta.totalPages > 1 && (
        <CarsPagination
          currentPage={meta.page}
          totalPages={meta.totalPages}
          onChange={(page) => {
            updateParams({ page: page > 1 ? page.toString() : null });
            document.getElementById("cars-results")?.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
              block: "start",
            });
          }}
        />
      )}

      <section className="max-w-[62ch] pt-14 sm:pt-20">
        <h2 className="mb-4 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">
          {tV2("seo.title")}
        </h2>
        <p className="mb-3 text-base text-muted-foreground">{tV2("seo.p1")}</p>
        <p className="mb-3 text-base text-muted-foreground">{tV2("seo.p2")}</p>
        <p className="text-base text-muted-foreground">{tV2("seo.p3")}</p>
      </section>
    </div>
  );
}

function CategoryTile({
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
      className="relative min-h-12 flex-none border-e border-b border-border px-4 text-sm font-medium text-foreground hover:bg-surface aria-pressed:bg-surface after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:bg-[repeating-linear-gradient(to_right,var(--accent)_0_12px,transparent_12px_20px)] after:opacity-0 aria-pressed:after:opacity-100 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-5 sm:text-base"
    >
      {label}
    </button>
  );
}
