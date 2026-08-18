import { cn } from "@/lib/utils";

interface CarCardSkeletonProps {
  className?: string;
}
export function CarCardSkeleton({ className }: CarCardSkeletonProps) {
  return (
    <div
      className={cn(
        "flex animate-pulse flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm",
        className
      )}
    >
      {/* car image */}
      <div className="aspect-[4/3] w-full bg-muted" />

      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* name / model */}
        <div className="space-y-2">
          <div className="h-4 w-3/4 rounded bg-muted" />
          <div className="h-3 w-1/2 rounded bg-muted" />
        </div>

        {/* specs (transmission / seats / fuel, etc.) */}
        <div className="flex flex-wrap gap-2">
          <div className="h-6 w-16 rounded-full bg-muted" />
          <div className="h-6 w-20 rounded-full bg-muted" />
          <div className="h-6 w-14 rounded-full bg-muted" />
        </div>

        {/* location / meta */}
        <div className="h-3 w-2/5 rounded bg-muted" />

        {/* price + CTA, pinned to the bottom so short/tall cards still align */}
        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="space-y-1.5">
            <div className="h-3 w-12 rounded bg-muted" />
            <div className="h-5 w-20 rounded bg-muted" />
          </div>
          <div className="h-10 w-24 rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

interface CarCardSkeletonGridProps {
  /** How many placeholder cards to render. Defaults to 6. */
  count?: number;
  className?: string;
}

/**
 * Drop-in replacement for the Cars grid while data is loading:
 *
 *   {isLoading ? <CarCardSkeletonGrid count={9} /> : <CarsGrid cars={cars} />}
 *
 * grid-cols-1 / sm:2 / lg:3 below is a common default — swap it for
 * whatever classes the real Cars grid uses so columns line up exactly.
 */
export function CarCardSkeletonGrid({ count = 6, className }: CarCardSkeletonGridProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading cars"
      className={cn("grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <CarCardSkeleton key={index} />
      ))}
      <span className="sr-only">Loading cars…</span>
    </div>
  );
}
