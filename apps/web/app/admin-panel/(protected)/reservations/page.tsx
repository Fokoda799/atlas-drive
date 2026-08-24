"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { ReservationStatusBadge } from "@/components/admin/reservation-status-badge";
import { ReservationStatusFilter } from "@/components/admin/reservation-status-filter";
import { EmptyState } from "@/components/admin/empty-state";
import { ErrorState } from "@/components/admin/error-state";
import { PaginationControls } from "@/components/admin/pagination-controls";
import { getReservations } from "@/lib/api/reservations";
import { AdminReservationDto, ReservationStatus, PaginatedMeta } from "@/lib/types";

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export default function AdminReservationsPage() {
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | "">("");
  const [page, setPage] = useState(1);
  const [reservations, setReservations] = useState<AdminReservationDto[]>([]);
  const [meta, setMeta] = useState<PaginatedMeta>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    setLoadStatus("loading");
    try {
      const result = await getReservations({ page, limit: 10, status: statusFilter || undefined });
      setReservations(result.data);
      setMeta(result.meta);
      setLoadStatus("ready");
    } catch {
      setLoadStatus("error");
    }
  }, [page, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  function handleStatusChange(next: ReservationStatus | "") {
    setStatusFilter(next);
    setPage(1); // every filter change starts back at page 1
  }

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-foreground">Reservations</h2>

      <ReservationStatusFilter value={statusFilter} onChange={handleStatusChange} />

      {loadStatus === "loading" && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {loadStatus === "error" && <ErrorState message="Unable to load reservations." onRetry={load} />}

      {loadStatus === "ready" && reservations.length === 0 && (
        <EmptyState icon={CalendarClock} title="No reservations found" description="Try a different status filter." />
      )}

      {loadStatus === "ready" && reservations.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[840px] text-sm">
              <thead className="bg-muted text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">Customer</th>
                  <th className="px-4 py-3 text-start">Contact</th>
                  <th className="px-4 py-3 text-start">Car</th>
                  <th className="px-4 py-3 text-start">Pickup city</th>
                  <th className="px-4 py-3 text-start">Pickup</th>
                  <th className="px-4 py-3 text-start">Return</th>
                  <th className="px-4 py-3 text-start">Status</th>
                  <th className="px-4 py-3 text-start">Requested</th>
                  <th className="px-4 py-3 text-start"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reservations.map((r) => (
                  <tr key={r.id} className="bg-surface">
                    <td className="px-4 py-3 font-medium text-foreground">{r.customerName}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div>{r.customerPhone}</div>
                      {r.customerEmail && <div className="text-xs">{r.customerEmail}</div>}
                    </td>
                    <td className="px-4 py-3 text-foreground">{r.car ? `${r.car.brand} ${r.car.model}` : "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.pickupCity}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDateTime(r.pickupAt)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDateTime(r.returnAt)}</td>
                    <td className="px-4 py-3">
                      <ReservationStatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDateTime(r.createdAt)}</td>
                    <td className="px-4 py-3 text-end">
                      <Link href={`/admin-panel/reservations/${r.id}`} className="font-medium text-primary hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PaginationControls meta={meta} onChange={setPage} />
        </>
      )}
    </div>
  );
}
