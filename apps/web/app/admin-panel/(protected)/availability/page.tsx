"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { CarSelect } from "@/components/admin/car-select";
import { Button } from "@/components/ui/button";
import { getCarAvailability } from "@/lib/api/cars";
import { PublicCarDto, AvailabilityResult } from "@/lib/types";
import { analytics } from "@/lib/analytics";

function toLocalInputValue(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInputValue(v: string): string {
  return v ? new Date(v).toISOString() : "";
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

export default function AvailabilityPage() {
  const [car, setCar] = useState<PublicCarDto | null>(null);
  const [pickupAt, setPickupAt] = useState("");
  const [returnAt, setReturnAt] = useState("");
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateError = pickupAt && returnAt && new Date(returnAt) <= new Date(pickupAt)
    ? "Return time must be after pickup time."
    : null;

  const canCheck = Boolean(car && pickupAt && returnAt && !dateError);

  async function handleCheck() {
    if (!car || !canCheck) return;
    setChecking(true);
    setError(null);
    setResult(null);
    try {
      const availability = await getCarAvailability(car.id, { pickupAt, returnAt });
      setResult(availability);
    } catch {
      setError("Couldn't check availability. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Check availability</h2>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-foreground">Car</label>
        <CarSelect
          value={car}
          onChange={(next) => {
            setCar(next);
            setResult(null);
          }}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="avail-pickup" className="mb-1.5 block text-sm font-medium text-foreground">
            Pickup
          </label>
          <input
            id="avail-pickup"
            type="datetime-local"
            value={toLocalInputValue(pickupAt)}
            onChange={(e) => {
              setPickupAt(fromLocalInputValue(e.target.value));
              setResult(null);
            }}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
        <div>
          <label htmlFor="avail-return" className="mb-1.5 block text-sm font-medium text-foreground">
            Return
          </label>
          <input
            id="avail-return"
            type="datetime-local"
            value={toLocalInputValue(returnAt)}
            onChange={(e) => {
              setReturnAt(fromLocalInputValue(e.target.value));
              setResult(null);
            }}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </div>

      {dateError && <p className="text-sm text-destructive">{dateError}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button onClick={handleCheck} disabled={!canCheck || checking} loading={checking}>
        Check availability
      </Button>

      {result && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            result.available ? "border-success/30 bg-success/5" : "border-warning/30 bg-warning/5"
          }`}
        >
          {result.available ? (
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          ) : (
            <XCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          )}
          <div>
            <p className="text-sm font-medium text-foreground">{result.available ? "Available" : "Unavailable"}</p>
            {!result.available && result.availableFrom && (
              <p className="mt-1 text-sm text-muted-foreground">
                Available from {formatDateTime(result.availableFrom)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
