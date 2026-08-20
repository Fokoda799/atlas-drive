"use client";

import Link from "next/link";
import { AdminReservationDto } from "@/lib/types";
import { ReservationStatusBadge } from "./reservation-status-badge";
import { EmptyState } from "./empty-state";
import { CalendarClock } from "lucide-react";

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function RecentReservationsTable({ reservations }: { reservations: AdminReservationDto[] }) {
  if (reservations.length === 0) {
    return <EmptyState icon={CalendarClock} title="No reservations yet" description="New requests will show up here." />;
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border sm:block">
        <table className="w-full text-sm">
          <thead className="bg-muted text-start text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-start">Customer</th>
              <th className="px-4 py-3 text-start">Car</th>
              <th className="px-4 py-3 text-start">Pickup</th>
              <th className="px-4 py-3 text-start">Return</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-start"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {reservations.map((r) => (
              <tr key={r.id} className="bg-surface">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{r.customerName}</p>
                  <p className="text-xs text-muted-foreground">{r.customerPhone}</p>
                </td>
                <td className="px-4 py-3 text-foreground">{r.car ? `${r.car.brand} ${r.car.model}` : "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDateTime(r.pickupAt)}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDateTime(r.returnAt)}</td>
                <td className="px-4 py-3">
                  <ReservationStatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-end">
                  <Link href={`/admin-panel/reservations/${r.id}`} className="text-sm font-medium text-primary hover:underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 sm:hidden">
        {reservations.map((r) => (
          <Link
            key={r.id}
            href={`/admin-panel/reservations/${r.id}`}
            className="block rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-foreground">{r.customerName}</p>
                <p className="text-xs text-muted-foreground">{r.car ? `${r.car.brand} ${r.car.model}` : "—"}</p>
              </div>
              <ReservationStatusBadge status={r.status} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {formatDateTime(r.pickupAt)} → {formatDateTime(r.returnAt)}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
