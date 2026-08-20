"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { CreateCarPayload, UpdateCarPayload } from "@/lib/types";

interface CarFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<CreateCarPayload>;
  onSubmit: (payload: CreateCarPayload | UpdateCarPayload) => Promise<void>;
}

const CURRENT_YEAR = new Date().getFullYear();

export function CarForm({ mode, initialValues, onSubmit }: CarFormProps) {
  const [values, setValues] = useState<Partial<CreateCarPayload>>({
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    airConditioning: true,
    ...initialValues,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof CreateCarPayload>(key: K, value: CreateCarPayload[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  const isValid =
    (mode === "edit" || (values.registrationNumber?.trim() ?? "").length > 0) &&
    (values.brand?.trim() ?? "").length > 0 &&
    (values.model?.trim() ?? "").length > 0 &&
    typeof values.year === "number" &&
    values.year >= 1900 &&
    values.year <= CURRENT_YEAR + 1 &&
    typeof values.basePricePerDay === "number" &&
    values.basePricePerDay >= 0 &&
    typeof values.markupRate === "number" &&
    values.markupRate >= 0 &&
    typeof values.seats === "number" &&
    values.seats >= 1;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(values as CreateCarPayload);
    } catch {
      setError(mode === "create" ? "Couldn't create the car. Please check the form and try again." : "Couldn't save changes. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {error && <Alert variant="error" title="Something went wrong" message={error} />}

      {mode === "create" && (
        <Field label="Registration number" required>
          <Input
            required
            value={values.registrationNumber ?? ""}
            onChange={(e) => set("registrationNumber", e.target.value)}
            placeholder="e.g. 12345-A-6"
          />
        </Field>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Brand" required>
          <Input required value={values.brand ?? ""} onChange={(e) => set("brand", e.target.value)} placeholder="e.g. Toyota" />
        </Field>
        <Field label="Model" required>
          <Input required value={values.model ?? ""} onChange={(e) => set("model", e.target.value)} placeholder="e.g. Corolla" />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Year" required>
          <Input
            type="number"
            required
            min={1900}
            max={CURRENT_YEAR + 1}
            value={values.year ?? ""}
            onChange={(e) => set("year", Number(e.target.value))}
          />
        </Field>
        <Field label="Seats" required>
          <Input type="number" required min={1} value={values.seats ?? ""} onChange={(e) => set("seats", Number(e.target.value))} />
        </Field>
        <Field label="Mileage (km)" hint="Optional">
          <Input
            type="number"
            min={0}
            value={values.currentMileage ?? ""}
            onChange={(e) => set("currentMileage", e.target.value ? Number(e.target.value) : undefined)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Base price / day (MAD)" required hint="Cost before markup">
          <Input
            type="number"
            required
            min={0}
            step="0.01"
            value={values.basePricePerDay ?? ""}
            onChange={(e) => set("basePricePerDay", Number(e.target.value))}
          />
        </Field>
        <Field label="Markup rate (%)" required hint="Added on top of base price for customers">
          <Input
            type="number"
            required
            min={0}
            step="0.01"
            value={values.markupRate ?? ""}
            onChange={(e) => set("markupRate", Number(e.target.value))}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Transmission" required>
          <Select value={values.transmission} onChange={(e) => set("transmission", e.target.value as CreateCarPayload["transmission"])}>
            <option value="AUTOMATIC">Automatic</option>
            <option value="MANUAL">Manual</option>
          </Select>
        </Field>
        <Field label="Fuel type" required>
          <Select value={values.fuelType} onChange={(e) => set("fuelType", e.target.value as CreateCarPayload["fuelType"])}>
            <option value="PETROL">Petrol</option>
            <option value="DIESEL">Diesel</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ELECTRIC">Electric</option>
          </Select>
        </Field>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-foreground">
        <input
          type="checkbox"
          checked={values.airConditioning ?? true}
          onChange={(e) => set("airConditioning", e.target.checked)}
          className="h-4 w-4 rounded border-border accent-[var(--color-primary)]"
        />
        Air conditioning
      </label>

      <Button type="submit" loading={submitting} disabled={submitting || !isValid}>
        {mode === "create" ? "Create car" : "Save changes"}
      </Button>
    </form>
  );
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
