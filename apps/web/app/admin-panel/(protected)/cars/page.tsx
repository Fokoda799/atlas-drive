"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Car as CarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CarsFiltersBar } from "@/components/admin/cars-filters-bar";
import { PaginationControls } from "@/components/admin/pagination-controls";
import { EmptyState } from "@/components/admin/empty-state";
import { ErrorState } from "@/components/admin/error-state";
import { useAuth } from "@/context/auth-context";
import { getCarsAdmin, deleteCar } from "@/lib/api/cars";
import { PublicCarDto, GetCarsParams } from "@/lib/types";

export default function AdminCarsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<GetCarsParams>({ page: 1, limit: 10 });
  const [cars, setCars] = useState<PublicCarDto[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await getCarsAdmin(filters);
      setCars(response.data);
      setMeta(response.meta);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this car permanently? This cannot be undone.")) return;
    try {
      await deleteCar(id);
      load();
    } catch {
      window.alert("Couldn't delete this car. It may have existing reservations.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">Cars</h2>
        <Link
          href="/admin-panel/cars/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add Car
        </Link>
      </div>

      <CarsFiltersBar filters={filters} onChange={setFilters} />

      {status === "loading" && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {status === "error" && <ErrorState message="Unable to load cars." onRetry={load} />}

      {status === "ready" && cars.length === 0 && (
        <EmptyState icon={CarIcon} title="No cars match these filters" description="Try adjusting or clearing the filters above." />
      )}

      {status === "ready" && cars.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">Car</th>
                  <th className="px-4 py-3 text-start">Year</th>
                  <th className="px-4 py-3 text-start">Price/day</th>
                  <th className="px-4 py-3 text-start">Transmission</th>
                  <th className="px-4 py-3 text-start">Fuel</th>
                  <th className="px-4 py-3 text-start">Seats</th>
                  <th className="px-4 py-3 text-start">Availability</th>
                  <th className="px-4 py-3 text-start"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cars.map((car) => (
                  <tr key={car.id} className="bg-surface">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                          {car.images?.[0] && <Image src={car.images[0].url} alt="" fill className="object-cover" sizes="56px" />}
                        </div>
                        <span className="font-medium text-foreground">
                          {car.brand} {car.model}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{car.year ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-foreground">{car.pricePerDay} MAD</td>
                    <td className="px-4 py-3 text-muted-foreground">{car.transmission === "AUTOMATIC" ? "Automatic" : "Manual"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{car.fuelType}</td>
                    <td className="px-4 py-3 text-muted-foreground">{car.seats}</td>
                    <td className="px-4 py-3">
                      {car.availability ? (
                        <Badge variant={car.availability.available ? "success" : "outline"}>
                          {car.availability.available ? "Available" : "Unavailable"}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3 text-sm">
                        <Link href={`/admin-panel/cars/${car.id}`} className="font-medium text-primary hover:underline">
                          View
                        </Link>
                        <Link href={`/admin-panel/cars/${car.id}/edit`} className="font-medium text-foreground hover:underline">
                          Edit
                        </Link>
                        {user?.role === "ADMIN" && (
                          <button type="button" onClick={() => handleDelete(car.id)} className="font-medium text-destructive hover:underline">
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PaginationControls meta={meta} onChange={(page) => setFilters((prev) => ({ ...prev, page }))} />
        </>
      )}
    </div>
  );
}
