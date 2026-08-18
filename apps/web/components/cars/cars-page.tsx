"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { PublicCarDto, FuelType, Transmission, GetCarsParams, CarsMeta } from "@/lib/types";
import { CarsSearchSummary } from "@/components/cars/cars-search-summary";
import { CarsFilters } from "@/components/cars/cars-filters";
import { CarsSort, SortOption } from "@/components/cars/cars-sort";
import { CarsGrid } from "@/components/cars/cars-grid";
import { CarsEmptyState } from "@/components/cars/cars-empty-state";
import { CarsPagination } from "@/components/cars/cars-pagination";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CarCardSkeletonGrid } from "@/components/cars/car-skeleton";

interface CarsPageProps {
  cars: PublicCarDto[];
  meta: CarsMeta;
  initialSearch: GetCarsParams;
}

type CarsFilterState = {
  brand: string | null;
  fuelType: FuelType | null;
  transmission: Transmission | null;
  seats: number | null;
  minPrice: string;
  maxPrice: string;
};

export function CarsPage({ cars, meta, initialSearch }: CarsPageProps) {
  const t = useTranslations("cars");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isLoading, startTransition] = useTransition();

  const [filters, setFilters] = useState<CarsFilterState>({
    brand: initialSearch.brand ?? null,
    fuelType: (initialSearch.fuelType as FuelType | undefined) ?? null,
    transmission: (initialSearch.transmission as Transmission | undefined) ?? null,
    seats: initialSearch.seats ?? null,
    minPrice: initialSearch.minPrice?.toString() ?? "",
    maxPrice: initialSearch.maxPrice?.toString() ?? "",
  });
  const [sort, setSort] = useState<SortOption>((initialSearch.sort as SortOption) ?? "recommended");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // NOTE: these options are derived only from the *current page* of results,
  // not the full catalog. That's fine for the mock dataset but will produce
  // an incomplete/shifting filter list against the real API — a brand with
  // no matches on the current page will vanish from this dropdown. Replace
  // with a dedicated filter-metadata endpoint (or a static list) before
  // relying on this in production.
  const brandOptions = useMemo(() => uniqueSorted(cars.map((c) => c.brand)), [cars]);
  const fuelTypeOptions = useMemo(() => uniqueSorted(cars.map((c) => c.fuelType)) as FuelType[], [cars]);
  const transmissionOptions = useMemo(
    () => uniqueSorted(cars.map((c) => c.transmission)) as Transmission[],
    [cars]
  );
  const seatOptions = useMemo(
    () => Array.from(new Set(cars.map((c) => c.seats))).sort((a, b) => a - b),
    [cars]
  );

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    // Every filter/sort change starts back at page 1.
    params.delete("page");

    const query = params.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    // Mark the navigation as non-urgent so the grid can communicate that
    // filtered server-rendered results are being fetched.
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  function handleClearFilters() {
    const cleared = {
      brand: null,
      fuelType: null,
      transmission: null,
      seats: null,
      minPrice: "",
      maxPrice: "",
    };
    setFilters(cleared);
    updateParams({
      brand: null,
      fuelType: null,
      transmission: null,
      seats: null,
      minPrice: null,
      maxPrice: null,
    });
  }

  function handleFilterChange(next: CarsFilterState) {
    setFilters(next);
    updateParams({
      brand: next.brand,
      fuelType: next.fuelType,
      transmission: next.transmission,
      seats: next.seats?.toString() ?? null,
      minPrice: next.minPrice || null,
      maxPrice: next.maxPrice || null,
    });
  }

  function handleSortChange(next: SortOption) {
    setSort(next);
    updateParams({ sort: next === "recommended" ? null : next });
  }

  function handlePageChange(page: number) {
    updateParams({ page: page > 1 ? page.toString() : null });
  }

  return (
    <div className="mt-12 px-8 pt-6 pb-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{t("title")}</h1>
        <p className="mt-1 text-muted-foreground">{t("description")}</p>
      </div>

      <div className="mb-8">
        <CarsSearchSummary
          pickupCity={initialSearch.pickupCity || null}
          pickupAt={initialSearch.pickupAt || null}
          returnAt={initialSearch.returnAt || null}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <CarsFilters
              filters={filters}
              onChange={handleFilterChange}
              onClear={handleClearFilters}
              brandOptions={brandOptions}
              fuelTypeOptions={fuelTypeOptions}
              transmissionOptions={transmissionOptions}
              seatOptions={seatOptions}
            />
          </div>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hidden"
            >
              <FilterIcon />
              {t("filters.title")}
            </button>
            <p className="hidden text-sm text-muted-foreground lg:block">
              {t("results.available", { count: meta.total })}
            </p>
            <CarsSort value={sort} onChange={handleSortChange} />
          </div>

          <p className="mb-4 text-sm text-muted-foreground lg:hidden">
            {t("results.available", { count: meta.total })}
          </p>

          {meta.total === 0 ? (
            <CarsEmptyState onClear={handleClearFilters} />
          ) : (
            isLoading ? (<CarCardSkeletonGrid count={9} />)
              : <CarsGrid cars={cars} pickupAt={initialSearch.pickupAt} returnAt={initialSearch.returnAt} pickupCity={initialSearch.pickupCity} />
          )}

          <CarsPagination currentPage={meta.page} totalPages={meta.totalPages} onChange={handlePageChange} />
        </div>
      </div>

      {mobileFiltersOpen && (
        <MobileFiltersDrawer onClose={() => setMobileFiltersOpen(false)} title={t("filters.title")}>
          <CarsFilters
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            brandOptions={brandOptions}
            fuelTypeOptions={fuelTypeOptions}
            transmissionOptions={transmissionOptions}
            seatOptions={seatOptions}
          />
        </MobileFiltersDrawer>
      )}
    </div>
  );
}

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 4h12M4.5 8h7M7 12h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function MobileFiltersDrawer({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;

    // Prevent the page behind the drawer from scrolling.
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-secondary/50"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="
          absolute inset-y-0 inser-s-0
          flex w-full max-w-xs flex-col
          bg-surface shadow-2xl
        "
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-semibold text-foreground">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="
              rounded p-1
              text-muted-foreground
              hover:text-foreground
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-primary
            "
          >
            <CloseIcon />
          </button>
        </div>

        {/* Scrollable filters */}
        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            overscroll-contain
            px-5 py-5
            touch-pan-y
          "
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
