"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, Car, Wrench, Plus, ListChecks, CalendarSearch } from "lucide-react";
import Link from "next/link";
import { StatCard } from "@/components/admin/stat-card";
import { RecentReservationsTable } from "@/components/admin/recent-reservations-table";
import { ErrorState } from "@/components/admin/error-state";
import { Button } from "@/components/ui/button";
import { getDashboardStats, DashboardStats } from "@/lib/api/dashboard";
import { getReservations } from "@/lib/api/reservations";
import { AdminReservationDto } from "@/lib/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<AdminReservationDto[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  async function load() {
    setStatus("loading");
    try {
      const [statsResult, reservationsResult] = await Promise.all([
        getDashboardStats(),
        getReservations({ limit: 5 }),
      ]);
      setStats(statsResult);
      setRecent(reservationsResult.data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (status === "loading") {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (status === "error" || !stats) {
    return <ErrorState message="Unable to load dashboard data." onRetry={load} />;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Pending Reservations" value={stats.pendingReservations} icon={Clock} tone="warning" />
        <StatCard label="Confirmed Reservations" value={stats.confirmedReservations} icon={CheckCircle2} tone="success" />
        {/* Fleet counts can't be computed correctly yet — see TODO in
            lib/api/dashboard.ts. Shown as "Not available" rather than a
            wrong number. */}
        <StatCard label="Active Cars" value={0} icon={Car} unavailable />
        <StatCard label="Cars Unavailable" value={0} icon={Wrench} unavailable />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/admin-panel/cars/new">
            <Plus aria-hidden="true" className="me-1.5 h-4 w-4" />
            Add Car
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/admin-panel/reservations">
            <ListChecks aria-hidden="true" className="me-1.5 h-4 w-4" />
            View Reservations
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/admin-panel/availability">
            <CalendarSearch aria-hidden="true" className="me-1.5 h-4 w-4" />
            Check Availability
          </Link>
        </Button>
      </div>

      <div>
        <h2 className="mb-3 text-base font-semibold text-foreground">Recent reservations</h2>
        <RecentReservationsTable reservations={recent} />
      </div>
    </div>
  );
}
