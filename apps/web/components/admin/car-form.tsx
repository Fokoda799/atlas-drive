"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-selecet";
import { Alert } from "@/components/ui/alert";
import { AdminCarDto, CreateCarPayload, PublicCarDto, ReservationCarImage } from "@/lib/types";
import { CarImageManager } from "@/components/admin/car-image-manager";
import { createCar, updateCar } from "@/lib/api/cars";
import { CreateCarVariantsDrawer } from "./create-car-variants-drawer";

interface CarFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<CreateCarPayload> & { slug?: string | null };
  initialCar?: PublicCarDto;
  onSubmit: (id: string) => Promise<void>;
}

const CURRENT_YEAR = new Date().getFullYear();

// Cleared when starting the next car in a batch — everything else (brand,
// price, category, features, etc.) is kept since it's usually identical
// across a batch of similar cars.
const PER_VEHICLE_FIELDS: (keyof CreateCarPayload)[] = ["registrationNumber", "currentMileage"];

export function CarForm({ mode, initialValues, initialCar, onSubmit }: CarFormProps) {
  const [formInstance, setFormInstance] = useState(0);
  const [car, setCar] = useState<PublicCarDto | null>(initialCar ?? null);
  const [variantsDrawerOpen, setVariantsDrawerOpen] = useState(false);
  const [bulkCreatedCars, setBulkCreatedCars] = useState<AdminCarDto[] | null>(null);

  const [values, setValues] = useState<Partial<CreateCarPayload> & { slug?: string | null }>({
    category: "ECONOMY",
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    features: [],
    ...initialValues,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Set right before creating, read once the image flush completes —
  // decides what happens after: redirect away, or reset for another car.
  const pendingActionRef = useRef<"create" | "createAnother">("create");

  const [justCreatedLabel, setJustCreatedLabel] = useState<string | null>(null);
  const [lastImages, setLastImages] = useState<ReservationCarImage[]>([]);
  const [reuseLastImages, setReuseLastImages] = useState(true);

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
    values.seats >= 1 &&
    typeof values.doors === "number" &&
    values.doors >= 1;

  const hasBaseFieldsForVariants =
    (values.brand?.trim() ?? "").length > 0 &&
    (values.model?.trim() ?? "").length > 0 &&
    typeof values.year === "number" && values.year >= 1900 && values.year <= CURRENT_YEAR + 1 &&
    typeof values.basePricePerDay === "number" && values.basePricePerDay >= 0 &&
    typeof values.markupRate === "number" && values.markupRate >= 0 &&
    typeof values.seats === "number" && values.seats >= 1 &&
    typeof values.doors === "number" && values.doors >= 1;

  async function performCreate(): Promise<PublicCarDto | null> {
    if (!isValid) return null;
    setSubmitting(true);
    setError(null);
    try {
      let savedCar: PublicCarDto;
      if (mode === "create") {
        savedCar = await createCar(values as CreateCarPayload);
      } else {
        if (!car) throw new Error("Car is not loaded.");
        savedCar = await updateCar(car.id, values);
      }
      setCar(savedCar);
      return savedCar;
    } catch {
      setError(mode === "create" ? "Couldn't create the car. Please check the form and try again." : "Couldn't save changes. Please try again.");
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pendingActionRef.current = "create";
    await performCreate();
  }

  async function handleCreateAndAddAnother() {
    pendingActionRef.current = "createAnother";
    await performCreate();
    // Nothing else happens here — the actual reset waits for
    // handleImagesFlushed, since images may still be uploading.
  }

  // Called by CarImageManager once whatever was staged for this car has
  // resolved. `finalImages` is passed directly rather than read from `car`
  // state, since `car` in this closure can be stale relative to the image
  // upload that just finished (state updates aren't synchronous).
  function handleImagesFlushed(finishedCarId: string, finalImages: ReservationCarImage[]) {
    if (pendingActionRef.current === "create") {
      onSubmit(finishedCarId);
      return;
    }

    // "createAnother" — keep these images available to reuse, reset the
    // per-vehicle fields, and clear `car` so a fresh CarImageManager mounts
    // for the next one.
    setLastImages(finalImages);
    setValues((prev) => {
      const next = { ...prev };
      PER_VEHICLE_FIELDS.forEach((field) => {
        next[field] = undefined;
      });
      return next;
    });
    setJustCreatedLabel(car ? `${car.brand} ${car.model}` : null);
    setCar(null);
    setFormInstance((n) => n + 1);
  }

  function handleImagesChange(images: PublicCarDto["images"]) {
    setCar((prev) => (prev ? { ...prev, images } : prev));
  }

  return (
    <div className="flex w-full flex-col justify-center space-y-8">
      {error && <Alert variant="error" title="Something went wrong" message={error} onClose={() => setError(null)} />}

      {justCreatedLabel && (
        <Alert
          variant="success"
          title="Car created"
          message={`${justCreatedLabel} was created. This form is ready for the next car.`}
          onClose={() => setJustCreatedLabel(null)}
        />
      )}

      {bulkCreatedCars && (
        <Alert
          variant="success"
          title={`${bulkCreatedCars.length} cars created`}
          message={bulkCreatedCars.map((c) => c.registrationNumber).join(", ")}
          onClose={() => setBulkCreatedCars(null)}
        />
      )}

      <CreateCarVariantsDrawer
        open={variantsDrawerOpen}
        onClose={() => setVariantsDrawerOpen(false)}
        baseValues={values}
        onCreated={(cars) => setBulkCreatedCars(cars)}
      />

      {!car && lastImages.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-4">
          <div>
            <p className="text-sm font-medium text-foreground">Reuse the last car's photos?</p>
            <p className="text-xs text-muted-foreground">
              {lastImages.length} photo{lastImages.length === 1 ? "" : "s"} will be attached to the next car without re-uploading.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={reuseLastImages}
              onChange={(e) => setReuseLastImages(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-[var(--color-primary)]"
            />
            Reuse
          </label>
        </div>
      )}

      <CarImageManager
        key={formInstance}
        carId={car?.id}
        images={car?.images ?? []}
        onChange={handleImagesChange}
        onFlushed={handleImagesFlushed}
        previewValues={values}
        initialReuseImages={
          !car && reuseLastImages && lastImages.length > 0
            ? lastImages.map((img) => ({ url: img.url, publicId: img.publicId }))
            : undefined
        }
      />

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {mode === "edit" && (
          <Field label="URL slug" hint="Leave empty to use the car ID in public links.">
            <Input
              value={values.slug ?? ""}
              onChange={(e) => setValues((prev) => ({ ...prev, slug: e.target.value || null }))}
              maxLength={180}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              aria-label="URL slug"
            />
          </Field>
        )}

        <Field label="Registration number" required>
          <Input
            required
            value={values.registrationNumber ?? ""}
            onChange={(e) => set("registrationNumber", e.target.value)}
            placeholder="e.g. 12345-A-6"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Brand" required>
            <Input required value={values.brand ?? ""} onChange={(e) => set("brand", e.target.value)} placeholder="e.g. Toyota" />
          </Field>
          <Field label="Model" required>
            <Input required value={values.model ?? ""} onChange={(e) => set("model", e.target.value)} placeholder="e.g. Corolla" />
          </Field>
        </div>

        <section className="space-y-4" aria-labelledby="car-descriptions-heading">
          <h3 id="car-descriptions-heading" className="text-base font-semibold text-foreground">
            Public descriptions
          </h3>
          {([
            ["descriptionFr", "French description"],
            ["descriptionEn", "English description"],
            ["descriptionAr", "Arabic description"],
          ] as const).map(([field, label]) => {
            const value = values[field] ?? "";
            return (
              <Field
                key={field}
                label={label}
                hint="Facts only: who the car suits, luggage, comfort. Leave empty for an automatic text."
              >
                <textarea
                  value={value}
                  onChange={(e) => set(field, e.target.value)}
                  maxLength={600}
                  rows={4}
                  aria-label={label}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <p className="mt-1 text-end text-xs text-muted-foreground" aria-live="polite">
                  {value.length}/600
                </p>
              </Field>
            );
          })}
        </section>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Year" required>
            <Input type="number" required min={1900} max={CURRENT_YEAR + 1} value={values.year ?? ""} onChange={(e) => set("year", Number(e.target.value))} />
          </Field>
          <Field label="Seats" required>
            <Input type="number" required min={1} value={values.seats ?? ""} onChange={(e) => set("seats", Number(e.target.value))} />
          </Field>
          <Field label="Doors" required>
            <Input type="number" required min={1} value={values.doors ?? ""} onChange={(e) => set("doors", Number(e.target.value))} />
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
            <Input type="number" required min={0} step="0.01" value={values.basePricePerDay ?? ""} onChange={(e) => set("basePricePerDay", Number(e.target.value))} />
          </Field>
          <Field label="Markup rate (%)" required hint="Added on top of base price for customers">
            <Input type="number" required min={0} step="0.01" value={values.markupRate ?? ""} onChange={(e) => set("markupRate", Number(e.target.value))} />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Category" required>
            <Select value={values.category ?? "ECONOMY"} onChange={(e) => set("category", e.target.value as CreateCarPayload["category"])}>
              <option value="ECONOMY">Economy</option>
              <option value="COMPACT">Compact</option>
              <option value="SUV">SUV</option>
              <option value="LUXURY">Luxury</option>
            </Select>
          </Field>
          <Field label="Transmission" required>
            <Select value={values.transmission ?? "AUTOMATIC"} onChange={(e) => set("transmission", e.target.value as CreateCarPayload["transmission"])}>
              <option value="AUTOMATIC">Automatic</option>
              <option value="MANUAL">Manual</option>
            </Select>
          </Field>
          <Field label="Fuel type" required>
            <Select value={values.fuelType ?? "PETROL"} onChange={(e) => set("fuelType", e.target.value as CreateCarPayload["fuelType"])}>
              <option value="PETROL">Petrol</option>
              <option value="DIESEL">Diesel</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ELECTRIC">Electric</option>
            </Select>
          </Field>
          <Field label="More Features" hint="Optional">
            <MultiSelect
              value={values.features ?? []}
              onChange={(features) => set("features", features as CreateCarPayload["features"])}
              options={[
                { value: "AIR_CONDITIONING", label: "Air Conditioning" },
                { value: "BACKUP_CAMERA", label: "Backup Camera" },
                { value: "CRUISE_CONTROL", label: "Cruise Control" },
                { value: "BLUETOOTH", label: "Bluetooth" },
                { value: "START_STOP", label: "Start/Stop" },
                { value: "GPS", label: "GPS" },
                { value: "PARKING_SENSORS", label: "Parking Sensors" },
                { value: "USB", label: "USB" },
                { value: "APPLE_CARPLAY", label: "Apple CarPlay" },
                { value: "ANDROID_AUTO", label: "Android Auto" },
                { value: "CHILD_SEAT", label: "Child Seat" },
                { value: "KEYLESS_ENTRY", label: "Keyless Entry" },
                { value: "AUTOMATIC_CLIMATE_CONTROL", label: "Automatic Climate Control" },
              ]}
            />
          </Field>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" loading={submitting && pendingActionRef.current === "create"} disabled={submitting || !isValid}>
            {mode === "create" ? "Create car" : "Save changes"}
          </Button>

          {mode === "create" && (
            <Button
              type="button"
              variant="outline"
              loading={submitting && pendingActionRef.current === "createAnother"}
              disabled={submitting || !isValid}
              onClick={handleCreateAndAddAnother}
            >
              Create & add another
            </Button>
          )}

          {mode === "create" && (
            <Button type="button" variant="outline" disabled={!hasBaseFieldsForVariants} onClick={() => setVariantsDrawerOpen(true)}>
              Create multiple variants
            </Button>
          )}
        </div>
      </form>
    </div>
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
