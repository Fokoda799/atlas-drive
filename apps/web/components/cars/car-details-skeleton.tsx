import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export function CarDetailsSkeleton() {
  return (
    <Container className="py-8">
      <Skeleton className="mb-6 h-4 w-64" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="mt-3 flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-20 rounded-lg" />
            ))}
          </div>

          <Skeleton className="mt-8 h-8 w-64" />
          <Skeleton className="mt-3 h-6 w-40" />

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        </div>

        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </Container>
  );
}
