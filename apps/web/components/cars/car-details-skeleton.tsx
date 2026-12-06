import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export function CarDetailsSkeleton({ label }: { label: string }) {
  return (
    <Container
      aria-busy="true"
      aria-label={label}
      className="max-w-[1200px] px-5 pt-4 sm:px-6 lg:px-10"
    >
      <Skeleton className="mb-5 h-8 w-72" />
      <Skeleton className="mb-3 h-5 w-32" />
      <Skeleton className="mb-6 h-14 w-3/4" />

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-x-14">
        <div className="lg:col-start-1 lg:row-start-1">
          <Skeleton className="aspect-[16/10] w-full" />
        </div>
        <Skeleton className="h-[34rem] rounded-md lg:col-start-2 lg:row-span-2 lg:row-start-1" />
        <div className="space-y-10 lg:col-start-1 lg:row-start-2">
          <div className="grid grid-cols-2 border-y border-border sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="m-4 h-14" />
            ))}
          </div>
          {Array.from({ length: 5 }).map((_, index) => (
            <section key={index} className="space-y-4 border-t border-border pt-8">
              <Skeleton className="h-9 w-2/3" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-5/6" />
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
}
