"use client";

import { useMemo, useRef, useState } from "react";
import { X, Layers, Upload, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { AdminCarDto, CarImageKind, CreateCarPayload, CreateCarVariant, ReservationCarImage } from "@/lib/types";
import { bulkCreateCars, MediaLibraryImage } from "@/lib/api/cars";
import { getImageUploadSignature, uploadToCloudinary, createCarImage } from "@/lib/api/car-images";
import { MediaLibraryDialog } from "./media-library-dialog";

interface CreateCarVariantsDrawerProps {
  open: boolean;
  onClose: () => void;
  // The shared fields already filled on the main form. Reused as-is for
  // every generated car, except whichever fields get checked below.
  baseValues: Partial<CreateCarPayload>;
  onCreated: (cars: AdminCarDto[]) => void;
}

type VariableFieldKey = "category" | "transmission" | "fuelType";

interface VariableFieldOption {
  key: VariableFieldKey;
  label: string;
  values: { value: string; label: string }[];
}

const VARIABLE_FIELDS: VariableFieldOption[] = [
  {
    key: "category",
    label: "Category",
    values: [
      { value: "ECONOMY", label: "Economy" },
      { value: "COMPACT", label: "Compact" },
      { value: "SUV", label: "SUV" },
      { value: "LUXURY", label: "Luxury" },
    ],
  },
  {
    key: "transmission",
    label: "Transmission",
    values: [
      { value: "AUTOMATIC", label: "Automatic" },
      { value: "MANUAL", label: "Manual" },
    ],
  },
  {
    key: "fuelType",
    label: "Fuel type",
    values: [
      { value: "PETROL", label: "Petrol" },
      { value: "DIESEL", label: "Diesel" },
      { value: "HYBRID", label: "Hybrid" },
      { value: "ELECTRIC", label: "Electric" },
    ],
  },
];

type Combo = Partial<Record<VariableFieldKey, string>>;

// One shared photo, staged locally before any car exists. Same shape as
// CarImageManager's PendingImage — exactly one of file/existing is set.
interface StagedImage {
  key: string;
  previewUrl: string;
  kind: CarImageKind;
  isIllustrative: boolean;
  file?: File; // a fresh upload — needs Cloudinary once, then reused for every car
  existing?: { url: string; publicId: string }; // already in Cloudinary — no upload needed
}

// Cartesian product of every selected field's chosen values.
// fuelType:[PETROL,DIESEL] x transmission:[AUTOMATIC,MANUAL]
//   -> (PETROL,AUTOMATIC) (PETROL,MANUAL) (DIESEL,AUTOMATIC) (DIESEL,MANUAL)
function buildCombos(fields: { key: VariableFieldKey; values: string[] }[]): Combo[] {
  return fields.reduce<Combo[]>(
    (combos, field) => combos.flatMap((combo) => field.values.map((value) => ({ ...combo, [field.key]: value }))),
    [{}],
  );
}

function comboLabel(combo: Combo, fields: VariableFieldOption[]): string {
  return fields
    .filter((f) => combo[f.key] !== undefined)
    .map((f) => f.values.find((v) => v.value === combo[f.key])?.label ?? combo[f.key])
    .join(" · ");
}

export function CreateCarVariantsDrawer({ open, onClose, baseValues, onCreated }: CreateCarVariantsDrawerProps) {
  const [checkedFields, setCheckedFields] = useState<Set<VariableFieldKey>>(new Set());
  const [selectedValues, setSelectedValues] = useState<Record<VariableFieldKey, string[]>>({
    category: [],
    transmission: [],
    fuelType: [],
  });
  const [registrations, setRegistrations] = useState<Record<number, string>>({});
  const [mileages, setMileages] = useState<Record<number, string>>({});

  const [pendingImages, setPendingImages] = useState<StagedImage[]>([]);
  const [imageKind, setImageKind] = useState<CarImageKind>("PHOTO");
  const [imageIllustrative, setImageIllustrative] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [imageDragOver, setImageDragOver] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeFields = VARIABLE_FIELDS.filter((f) => checkedFields.has(f.key));

  // Only counts as "ready" once every checked field actually has values
  // picked — otherwise the product below would silently ignore it.
  const readyForPreview = activeFields.length > 0 && activeFields.every((f) => selectedValues[f.key].length > 0);

  const combos = useMemo(
    () => (readyForPreview ? buildCombos(activeFields.map((f) => ({ key: f.key, values: selectedValues[f.key] }))) : []),
    [readyForPreview, activeFields, selectedValues],
  );

  function toggleField(key: VariableFieldKey) {
    setCheckedFields((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        setSelectedValues((v) => ({ ...v, [key]: [] }));
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function toggleValue(key: VariableFieldKey, value: string) {
    setSelectedValues((prev) => {
      const current = prev[key];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [key]: next };
    });
  }

  function handleImageFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const selected = Array.from(files);
    const sourceFiles =
      imageKind === "CUTOUT"
        ? selected.filter((file) =>
            ["image/png", "image/webp"].includes(file.type),
          )
        : selected;
    if (sourceFiles.length !== selected.length) {
      setError("Cutouts must be PNG or WebP files so transparency is preserved.");
    } else {
      setError(null);
    }
    if (sourceFiles.length === 0) return;

    const staged: StagedImage[] = sourceFiles.map((file) => ({
      key: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      kind: imageKind,
      isIllustrative: imageIllustrative,
    }));
    setPendingImages((prev) => [...prev, ...staged]);
  }

  function handleImageLibrarySelect(chosen: MediaLibraryImage[]) {
    const staged: StagedImage[] = chosen.map((img) => ({
      key: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      previewUrl: img.url,
      existing: { url: img.url, publicId: img.publicId },
      kind: imageKind,
      isIllustrative: imageIllustrative,
    }));
    setPendingImages((prev) => [...prev, ...staged]);
  }

  function handleRemoveImage(key: string) {
    setPendingImages((prev) => {
      const item = prev.find((p) => p.key === key);
      if (item?.file) URL.revokeObjectURL(item.previewUrl); // only real object URLs need revoking
      return prev.filter((p) => p.key !== key);
    });
  }

  function handleImageMetadataChange(
    key: string,
    changes: { kind?: CarImageKind; isIllustrative?: boolean },
  ) {
    setPendingImages((prev) =>
      prev.map((image) =>
        image.key === key
          ? {
              ...image,
              kind: changes.kind ?? image.kind,
              isIllustrative:
                changes.isIllustrative ?? image.isIllustrative,
            }
          : image,
      ),
    );
  }

  const registrationValues = combos.map((_, i) => registrations[i]?.trim() ?? "");
  const allRegistrationsFilled = readyForPreview && registrationValues.every((r) => r.length > 0);
  const hasDuplicateRegistrations = new Set(registrationValues).size !== registrationValues.length;
  const canSubmit = readyForPreview && combos.length > 0 && allRegistrationsFilled && !hasDuplicateRegistrations;

  // Turns the staged images into real Cloudinary {url, publicId} pairs,
  // uploading each fresh file exactly ONCE regardless of how many cars
  // end up in the batch. `referenceCarId` just needs to be a real car —
  // it's only used to obtain an upload signature, the resulting image
  // isn't tied to that car until createCarImage links it explicitly.
  async function resolveSharedImages(
    referenceCarId: string,
  ): Promise<
    {
      url: string;
      publicId: string;
      kind: CarImageKind;
      isIllustrative: boolean;
    }[]
  > {
    const resolved: {
      url: string;
      publicId: string;
      kind: CarImageKind;
      isIllustrative: boolean;
    }[] = [];
    for (const item of pendingImages) {
      if (item.existing) {
        resolved.push({
          ...item.existing,
          kind: item.kind,
          isIllustrative: item.isIllustrative,
        });
      } else if (item.file) {
        const signature = await getImageUploadSignature(referenceCarId);
        const uploaded = await uploadToCloudinary(item.file, signature);
        resolved.push({
          url: uploaded.url,
          publicId: uploaded.publicId,
          kind: item.kind,
          isIllustrative: item.isIllustrative,
        });
        URL.revokeObjectURL(item.previewUrl);
      }
    }
    return resolved;
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const variants: CreateCarVariant[] = combos.map((combo, i) => ({
        registrationNumber: registrations[i].trim(),
        currentMileage: mileages[i]?.trim() ? Number(mileages[i]) : undefined,
        // `combo`'s values are typed as plain `string` (see the `Combo`
        // type above), but they only ever come from VARIABLE_FIELDS'
        // hard-coded `value`s — the same literals CreateCarVariant expects.
        category: combo.category as CreateCarPayload["category"] | undefined,
        transmission: combo.transmission as CreateCarPayload["transmission"] | undefined,
        fuelType: combo.fuelType as CreateCarPayload["fuelType"] | undefined,
      }));

      const cars = await bulkCreateCars({
        brand: baseValues.brand!,
        model: baseValues.model!,
        year: baseValues.year!,
        descriptionFr: baseValues.descriptionFr,
        descriptionEn: baseValues.descriptionEn,
        descriptionAr: baseValues.descriptionAr,
        basePricePerDay: baseValues.basePricePerDay!,
        markupRate: baseValues.markupRate!,
        category: baseValues.category!,
        transmission: baseValues.transmission!,
        fuelType: baseValues.fuelType!,
        seats: baseValues.seats!,
        doors: baseValues.doors!,
        features: baseValues.features,
        variants,
      });

      // Cars exist at this point no matter what happens with photos next —
      // a photo failure should never look like the cars weren't created.
      let carsWithImages = cars;
      if (pendingImages.length > 0) {
        try {
          const sharedImages = await resolveSharedImages(cars[0].id);
          carsWithImages = await Promise.all(
            cars.map(async (car) => {
              const attached: ReservationCarImage[] = [];
              for (const [index, img] of sharedImages.entries()) {
                const created = await createCarImage(car.id, {
                  url: img.url,
                  publicId: img.publicId,
                  position: index,
                  kind: img.kind,
                  isIllustrative: img.isIllustrative,
                });
                attached.push(created);
              }
              return { ...car, images: attached };
            }),
          );
        } catch {
          setError(`${cars.length} car(s) were created, but attaching photos failed. Add photos from each car's edit page instead.`);
        }
      }

      onCreated(carsWithImages);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't create the cars. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setCheckedFields(new Set());
    setSelectedValues({ category: [], transmission: [], fuelType: [] });
    setRegistrations({});
    setMileages({});
    pendingImages.forEach((img) => {
      if (img.file) URL.revokeObjectURL(img.previewUrl);
    });
    setPendingImages([]);
    setError(null);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-foreground/20" onClick={handleClose} />

      <div className="relative flex h-full w-full max-w-lg flex-col overflow-hidden border-l border-border bg-background shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Layers aria-hidden="true" className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Create multiple variants</h2>
          </div>
          <button type="button" onClick={handleClose} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-4">
          {error && <Alert variant="error" title="Couldn't create cars" message={error} onClose={() => setError(null)} />}

          <p className="text-xs text-muted-foreground">
            Pick the fields that should differ across cars. Everything else on the form stays the same for every car created.
          </p>

          <div className="space-y-4">
            {VARIABLE_FIELDS.map((field) => {
              const checked = checkedFields.has(field.key);
              return (
                <div key={field.key} className="rounded-lg border border-border p-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleField(field.key)}
                      className="h-4 w-4 rounded border-border accent-[var(--color-primary)]"
                    />
                    Vary by {field.label}
                  </label>

                  {checked && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {field.values.map((v) => {
                        const active = selectedValues[field.key].includes(v.value);
                        return (
                          <button
                            key={v.value}
                            type="button"
                            onClick={() => toggleValue(field.key, v.value)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border text-muted-foreground hover:border-primary/50"
                            }`}
                          >
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {readyForPreview && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">
                  {combos.length} car{combos.length === 1 ? "" : "s"} will be created
                </p>
                {hasDuplicateRegistrations && (
                  <span className="text-xs font-medium text-destructive">Registration numbers must be unique</span>
                )}
              </div>

              <div className="space-y-2">
                {combos.map((combo, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-lg border border-border p-2.5">
                    <span className="flex-1 text-xs font-medium text-foreground">{comboLabel(combo, activeFields)}</span>
                    <Input
                      value={registrations[i] ?? ""}
                      onChange={(e) => setRegistrations((prev) => ({ ...prev, [i]: e.target.value }))}
                      placeholder="Registration #"
                      className="max-w-[140px]"
                    />
                    <Input
                      type="number"
                      value={mileages[i] ?? ""}
                      onChange={(e) => setMileages((prev) => ({ ...prev, [i]: e.target.value }))}
                      placeholder="Mileage"
                      className="max-w-[100px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {readyForPreview && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Photos</p>
              <p className="text-xs text-muted-foreground">
                Optional. The same photos will be attached to every car created in this batch.
              </p>

              <div className="flex flex-wrap items-end gap-4 rounded-lg border border-border p-3">
                <label className="flex flex-col gap-1 text-xs font-medium text-foreground">
                  Type for new images
                  <select
                    value={imageKind}
                    onChange={(event) =>
                      setImageKind(
                        event.target.value === "CUTOUT" ? "CUTOUT" : "PHOTO",
                      )
                    }
                    className="h-9 rounded-md border border-border bg-background px-2 text-sm"
                  >
                    <option value="PHOTO">Photo</option>
                    <option value="CUTOUT">Image de carte détourée</option>
                  </select>
                </label>
                <label className="flex min-h-9 items-center gap-2 text-xs text-foreground">
                  <input
                    type="checkbox"
                    checked={imageIllustrative}
                    onChange={(event) =>
                      setImageIllustrative(event.target.checked)
                    }
                    className="h-4 w-4 rounded border-border accent-[var(--color-primary)]"
                  />
                  Image illustrative (non contractuelle)
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  onDragOver={(e) => { e.preventDefault(); setImageDragOver(true); }}
                  onDragLeave={() => setImageDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setImageDragOver(false); handleImageFiles(e.dataTransfer.files); }}
                  onClick={() => imageInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && imageInputRef.current?.click()}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    imageDragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  <Upload aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">Drag images, or click to upload</p>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleImageFiles(e.target.files)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setLibraryOpen(true)}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border p-4 text-center transition-colors hover:border-primary/50"
                >
                  <Images aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">Choose from media library</p>
                </button>
              </div>

              <MediaLibraryDialog open={libraryOpen} onClose={() => setLibraryOpen(false)} onSelect={handleImageLibrarySelect} />

              {pendingImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {pendingImages.map((img) => (
                    <div key={img.key} className="min-w-0 space-y-2">
                      <div
                        className={`group relative aspect-square overflow-hidden rounded-md border border-border ${
                          img.kind === "CUTOUT" ? "bg-surface" : "bg-muted"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- plain preview thumbnail, no need for next/image's optimizations here */}
                        <img
                          src={img.previewUrl}
                          alt=""
                          className={`h-full w-full ${
                            img.kind === "CUTOUT" ? "object-contain" : "object-cover"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img.key)}
                          aria-label="Remove image"
                          className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary/80 text-secondary-foreground opacity-0 transition-opacity hover:bg-destructive group-hover:opacity-100"
                        >
                          <X aria-hidden="true" className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {img.kind === "CUTOUT" ? "Image de carte détourée" : "Photo"}
                        </span>
                        {img.isIllustrative && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            Illustrative
                          </span>
                        )}
                      </div>
                      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                        Type
                        <select
                          value={img.kind}
                          onChange={(event) =>
                            handleImageMetadataChange(img.key, {
                              kind:
                                event.target.value === "CUTOUT"
                                  ? "CUTOUT"
                                  : "PHOTO",
                            })
                          }
                          className="h-8 min-w-0 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                        >
                          <option value="PHOTO">Photo</option>
                          <option value="CUTOUT">Image de carte détourée</option>
                        </select>
                      </label>
                      <label className="flex items-start gap-2 text-[11px] leading-tight text-muted-foreground">
                        <input
                          type="checkbox"
                          checked={img.isIllustrative}
                          onChange={(event) =>
                            handleImageMetadataChange(img.key, {
                              isIllustrative: event.target.checked,
                            })
                          }
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-border accent-[var(--color-primary)]"
                        />
                        Image illustrative (non contractuelle)
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-border px-5 py-4">
          <Button type="button" loading={submitting} disabled={!canSubmit || submitting} onClick={handleSubmit} className="w-full">
            {!readyForPreview
              ? "Select field values to continue"
              : combos.length > 1
                ? `Create ${combos.length} cars`
                : "Create car"}
          </Button>
        </div>
      </div>
    </div>
  );
}
