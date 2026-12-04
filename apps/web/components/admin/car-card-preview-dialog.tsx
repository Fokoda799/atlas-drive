"use client";

import Image from "next/image";
import { CalendarDays, Fuel, Cog, Users, CheckCircle2, X } from "lucide-react";
import { CarImageKind, CreateCarPayload } from "@/lib/types";
import { FEATURE_ICONS } from "@/lib/car-features";

interface CarCardPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  imageUrl: string | null;
  imageKind?: CarImageKind;
  values: Partial<CreateCarPayload>;
}

function prettifyFeature(feature: string): string {
  return feature.toLowerCase().split("_").map((word) => word[0]?.toUpperCase() + word.slice(1)).join(" ");
}

// Approximation for preview purposes only — see the note above this component.
function estimatePricePerDay(basePricePerDay?: number, markupRate?: number): number | null {
  if (typeof basePricePerDay !== "number") return null;
  return basePricePerDay * (1 + (markupRate ?? 0) / 100);
}

export function CarCardPreviewDialog({
  open,
  onClose,
  imageUrl,
  imageKind = "PHOTO",
  values,
}: CarCardPreviewDialogProps) {
  if (!open) return null;

  const features = values.features ?? [];
  const estimatedPrice = estimatePricePerDay(values.basePricePerDay, values.markupRate);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-background p-4 shadow-xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Card preview</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">Approximate — live labels are translated; this uses plain English placeholders.</p>

        {/* Mirrors CarCard's actual markup and classes, so what's framed
            here is genuinely what will show up on the listing page. */}
        <div className="w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div
            className={`relative aspect-[8/5] overflow-hidden ${
              imageKind === "CUTOUT" ? "bg-surface" : "bg-neutral-100"
            }`}
          >
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt=""
                fill
                className={
                  imageKind === "CUTOUT"
                    ? "object-contain object-bottom"
                    : "object-cover object-bottom"
                }
                sizes="400px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-sm text-neutral-400">No image yet</div>
            )}

            <div className="absolute left-0 top-0 max-w-[78%] bg-secondary px-4 py-3 pe-8 text-secondary-foreground [clip-path:polygon(0_0,100%_0,80%_100%,0_100%)]">
              <p className="text-[10px] font-semibold uppercase tracking-wider opacity-70">{values.brand || "Brand"}</p>
              <p className="truncate text-lg font-black uppercase leading-tight">{values.model || "Model"}</p>
            </div>

            <div className="absolute start-4 top-16">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-success-foreground shadow-sm">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Available
              </span>
            </div>

            {features.length > 0 && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent px-3 pb-2.5 pt-6">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {features.slice(0, 4).map((feature) => {
                    const Icon = FEATURE_ICONS[feature];
                    return (
                      <span key={feature} className="flex items-center gap-1 rounded-full bg-black/30 px-2 py-1 text-[16px] font-medium text-white backdrop-blur-sm">
                        {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                        {prettifyFeature(feature)}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 divide-x divide-border border-b border-border bg-muted/40">
            <PreviewStatCell icon={<CalendarDays className="h-4 w-4" />} label="Year" value={values.year ?? "—"} />
            <PreviewStatCell icon={<Fuel className="h-4 w-4" />} label="Fuel" value={values.fuelType ?? "—"} />
            <PreviewStatCell icon={<Cog className="h-4 w-4" />} label="Gearbox" value={values.transmission ?? "—"} />
            <PreviewStatCell icon={<Users className="h-4 w-4" />} label="Seats" value={values.seats ?? "—"} />
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-2xl tracking-tight text-neutral-900">
                {estimatedPrice !== null ? `${estimatedPrice.toFixed(2)} MAD` : "—"}
              </span>
              <span className="text-sm font-medium text-neutral-400">/ day</span>
            </div>
            <span className="inline-flex items-center justify-center rounded-md border border-border px-4 py-2.5 text-sm font-medium text-foreground">Reserve</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewStatCell({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2 py-3 text-center">
      <div className="text-muted-foreground">{icon}</div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm font-bold text-foreground">{value}</p>
    </div>
  );
}
