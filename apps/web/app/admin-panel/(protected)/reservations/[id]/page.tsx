"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, Ban } from "lucide-react";
import { ReservationStatusBadge } from "@/components/admin/reservation-status-badge";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { ErrorState } from "@/components/admin/error-state";
import { getReservationById, confirmReservation, rejectReservation, cancelReservation } from "@/lib/api/reservations";
import { AdminReservationDto } from "@/lib/types";
import { analytics } from "@/lib/analytics";

function formatDateTime(value?: string | null): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

type DialogState = "confirm" | "reject" | "cancel" | null;

export default function ReservationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [reservation, setReservation] = useState<AdminReservationDto | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [dialog, setDialog] = useState<DialogState>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function load() {
    setStatus("loading");
    try {
      const result = await getReservationById(id);
      setReservation(result);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleConfirm() {
    if (!reservation) return;
    setActionError(null);
    try {
      const updated = await confirmReservation(id);
      try {
        analytics.reservationConfirmed(reservation.id, {
          car_id: reservation.carId,
          pickup_city: reservation.pickupCity,
          pickup_at: reservation.pickupAt,
          return_at: reservation.returnAt,
        });
      } catch {
        setReservation(updated);
        return;
      }
      setReservation(updated);
    } catch {
      setActionError("Couldn't confirm this reservation. It may have already changed status — try refreshing.");
    } finally {
      setDialog(null);
    }
  }

  async function handleReject(reason?: string) {
    if (!reason) return;
    setActionError(null);
    try {
      const updated = await rejectReservation(id, { reason });
      setReservation(updated);
    } catch {
      setActionError("Couldn't reject this reservation. Please try again.");
    } finally {
      setDialog(null);
    }
  }

  async function handleCancel(reason?: string) {
    if (!reason) return;
    setActionError(null);
    try {
      const updated = await cancelReservation(id, { reason });
      setReservation(updated);
    } catch {
      setActionError("Couldn't cancel this reservation. Please try again.");
    } finally {
      setDialog(null);
    }
  }

  if (status === "loading") return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  if (status === "error" || !reservation) return <ErrorState message="Unable to load this reservation." onRetry={load} />;

  const canConfirm = reservation.status === "PENDING" || reservation.status === "WAITING";
  const canReject = reservation.status === "PENDING" || reservation.status === "WAITING";
  const canCancel = reservation.status === "CONFIRMED";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Reservation</p>
          <h2 className="text-lg font-semibold text-foreground">{reservation.customerName}</h2>
        </div>
        <ReservationStatusBadge status={reservation.status} />
      </div>

      {actionError && <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{actionError}</p>}

      <Section title="Customer">
        <Row label="Name" value={reservation.customerName} />
        <Row label="Phone" value={reservation.customerPhone} />
        {reservation.customerEmail && <Row label="Email" value={reservation.customerEmail} />}
      </Section>

      <Section title="Rental">
        {reservation.car && (
          <Row
            label="Vehicle"
            value={
              <Link href={`/admin-panel/cars/${reservation.car.id}`} className="text-primary hover:underline">
                {reservation.car.brand} {reservation.car.model}
              </Link>
            }
          />
        )}
        <Row label="Pickup city" value={reservation.pickupCity} />
        {reservation.pickupAddress && <Row label="Pickup address" value={reservation.pickupAddress} />}
        <Row label="Pickup" value={formatDateTime(reservation.pickupAt)} />
        <Row label="Return" value={formatDateTime(reservation.returnAt)} />
        <Row label="Duration" value={`${reservation.rentalDays} day${reservation.rentalDays === 1 ? "" : "s"}`} />
        <Row label="Total price" value={`${reservation.totalPrice} MAD`} mono />
      </Section>

      {(reservation.customerNotes || reservation.rejectionReason || reservation.cancellationReason) && (
        <Section title="Additional information">
          {reservation.customerNotes && <Row label="Customer notes" value={reservation.customerNotes} />}
          {reservation.rejectionReason && <Row label="Rejection reason" value={reservation.rejectionReason} />}
          {reservation.cancellationReason && <Row label="Cancellation reason" value={reservation.cancellationReason} />}
        </Section>
      )}

      {(canConfirm || canReject || canCancel) && (
        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
          {canConfirm && (
            <button
              type="button"
              onClick={() => setDialog("confirm")}
              className="inline-flex items-center gap-1.5 rounded-md bg-success px-4 py-2 text-sm font-medium text-success-foreground hover:bg-success/90"
            >
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              Confirm
            </button>
          )}
          {canReject && (
            <button
              type="button"
              onClick={() => setDialog("reject")}
              className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/5"
            >
              <XCircle aria-hidden="true" className="h-4 w-4" />
              Reject
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setDialog("cancel")}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <Ban aria-hidden="true" className="h-4 w-4" />
              Cancel
            </button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={dialog === "confirm"}
        title="Confirm this reservation?"
        description="The customer will be considered booked for these dates."
        confirmLabel="Confirm"
        onConfirm={handleConfirm}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "reject"}
        title="Reject this reservation?"
        description="The customer's request will be declined."
        confirmLabel="Reject"
        destructive
        requireReason
        reasonLabel="Reason for rejection"
        onConfirm={handleReject}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "cancel"}
        title="Cancel this reservation?"
        description="This confirmed booking will be cancelled."
        confirmLabel="Cancel reservation"
        destructive
        requireReason
        reasonLabel="Reason for cancellation"
        onConfirm={handleCancel}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-foreground">{title}</h3>
      <div className="space-y-1.5 rounded-xl border border-border bg-surface p-4 text-sm">{children}</div>
    </section>
  );
}

function Row({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono text-foreground" : "text-end text-foreground"}>{value}</span>
    </div>
  );
}
