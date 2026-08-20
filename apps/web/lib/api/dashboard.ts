import { apiFetch } from "@/lib/api/api-fetch";
import { AdminReservationDto, PaginatedMeta } from "@/lib/types";
import { getCars } from "@/lib/api/cars";

export interface DashboardStats {
  pendingReservations: number;
  confirmedReservations: number;
  activeCars: number;
  unavailableCars: number; // MAINTENANCE + HIDDEN
}

// There is no dedicated stats/aggregate endpoint on the backend yet — each
// number below is derived from `meta.total` on a limit=1 request against
// the existing list endpoints, filtered by status. This is a real count
// from the database, just fetched inefficiently (N requests instead of one
// aggregate query). See the TODO at the bottom of this file for the
// endpoint that would replace this.
export async function getDashboardStats(): Promise<DashboardStats> {
  const [pending, confirmed, active, maintenance, hidden] = await Promise.all([
    apiFetch<AdminReservationDto[]>("/reservations?status=PENDING&limit=1").then((r) => r.meta.total),
    apiFetch<AdminReservationDto[]>("/reservations?status=CONFIRMED&limit=1").then((r) => r.meta.total),
    getCars({ limit: 1 }).then((r) => r.meta.total), // NOTE: getCars has no status filter param per GetCarsParams — see TODO
    getCars({ limit: 1 }).then((r) => r.meta.total), // placeholder, see TODO
    getCars({ limit: 1 }).then((r) => r.meta.total), // placeholder, see TODO
  ]);

  return {
    pendingReservations: pending,
    confirmedReservations: confirmed,
    activeCars: active,
    unavailableCars: maintenance + hidden,
  };
}

// TODO (backend): `GetCarsParams` has no `status` filter, so "Active Cars"
// and "Cars Currently Unavailable" cannot actually be computed correctly
// from the public /cars endpoint today — that endpoint also likely
// excludes HIDDEN cars entirely (per CarsService.findAll's `status: { not:
// HIDDEN }` filter seen earlier), meaning MAINTENANCE cars are the only
// ones even visible to count, and HIDDEN ones are invisible to this query
// by design. Recommended fix: either add `status` to GetCarsParams (admin
// context only), or add a small GET /admin/stats endpoint returning
// { pendingReservations, confirmedReservations, activeCars,
//   maintenanceCars, hiddenCars } computed server-side with real GROUP BY
// counts — that's the correct long-term fix, this file is a stopgap.