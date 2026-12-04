import { cn } from "@/lib/utils";

interface CarCardSkeletonProps {
  className?: string;
}

export function CarCardSkeleton({ className }: CarCardSkeletonProps) {
  return (
    <li
      className={cn(
        "flex min-w-0 animate-pulse flex-col border-e border-b border-border",
        className,
      )}
    >
      <article className="flex flex-1 flex-col">
        <div className="relative flex h-[168px] items-end px-5 sm:h-44 sm:px-7">
          <div className="absolute start-5 top-4 h-4 w-24 rounded bg-muted sm:start-7" />
          <div className="mb-1 h-20 w-3/4 max-w-[250px] rounded bg-muted" />
          <div className="absolute inset-x-0 bottom-1 h-1 bg-primary/30" />
        </div>
        <div className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-4 sm:px-7">
          <div className="h-7 w-3/4 rounded bg-muted" />
          <div className="h-11 border-y border-border bg-muted/50" />
          <div className="h-4 w-2/3 rounded bg-muted" />
          <div className="mt-auto flex items-end justify-between gap-4 pt-2">
            <div className="space-y-2">
              <div className="h-7 w-24 rounded bg-muted" />
              <div className="h-4 w-16 rounded bg-muted" />
            </div>
            <div className="h-11 w-36 rounded-md bg-muted" />
          </div>
        </div>
      </article>
    </li>
  );
}

interface CarCardSkeletonGridProps {
  count?: number;
  className?: string;
}

export function CarCardSkeletonGrid({ count = 6, className }: CarCardSkeletonGridProps) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading cars">
      <ul
        className={cn(
          "grid grid-cols-1 border-s border-t border-border min-[900px]:grid-cols-2 min-[1000px]:grid-cols-3",
          className,
        )}
      >
        {Array.from({ length: count }).map((_, index) => (
          <CarCardSkeleton key={index} />
        ))}
      </ul>
      <span className="sr-only">Loading cars…</span>
    </div>
  );
}
