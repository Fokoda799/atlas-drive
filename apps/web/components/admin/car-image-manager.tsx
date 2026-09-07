"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, GripVertical, Star, Images, Crop, Eye } from "lucide-react";
import { CreateCarPayload, ReservationCarImage } from "@/lib/types";
import { getImageUploadSignature, uploadToCloudinary, createCarImage, updateCarImage, deleteCarImage } from "@/lib/api/car-images";
import { ConfirmDialog } from "./confirm-dialog";
import { Alert } from "@/components/ui/alert";
import { MediaLibraryImage } from "@/lib/api/cars";
import { MediaLibraryDialog } from "./media-library-dialog";
import { ImageCropDialog } from "./image-crop-dialog";
import { CarCardPreviewDialog } from "./car-card-preview-dialog";

interface CarImageManagerProps {
  carId?: string;
  images: ReservationCarImage[];
  onChange: (images: ReservationCarImage[]) => void;
  onFlushed?: (carId: string, finalImages: ReservationCarImage[]) => void;
  initialReuseImages?: { url: string; publicId: string }[];
  // Shared-field values from the parent form — used only to render the
  // "Preview card" dialog. Optional so this component still works fine if
  // a caller doesn't need the preview feature at all.
  previewValues?: Partial<CreateCarPayload>;
}

interface PendingImage {
  key: string;
  previewUrl: string;
  file?: File;
  existing?: { url: string; publicId: string };
}

interface CropQueueItem {
  key: string;
  previewUrl: string;
  sourceFile?: File;
  sourceExisting?: { url: string; publicId: string };
}

interface RecropTarget {
  key: string;
  previewUrl: string;
}

type Slot =
  | { kind: "uploaded"; key: string; image: ReservationCarImage }
  | { kind: "pending"; key: string; pending: PendingImage };

function arrayMove<T>(arr: T[], from: number, to: number): T[] {
  const copy = [...arr];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

function seedPendingFromReuse(reuse?: { url: string; publicId: string }[]): PendingImage[] {
  if (!reuse || reuse.length === 0) return [];
  return reuse.map((img) => ({
    key: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    previewUrl: img.url,
    existing: { url: img.url, publicId: img.publicId },
  }));
}

export function CarImageManager({ carId, images, onChange, onFlushed, initialReuseImages, previewValues }: CarImageManagerProps) {
  const [pending, setPending] = useState<PendingImage[]>(() => seedPendingFromReuse(initialReuseImages));
  const [order, setOrder] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [cropQueue, setCropQueue] = useState<CropQueueItem[]>([]);
  const [recropTarget, setRecropTarget] = useState<RecropTarget | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const flushingRef = useRef(false);
  const dragState = useRef<{ key: string; pointerId: number } | null>(null);

  const queueItem = cropQueue[0] ?? null;
  const activeCrop: { source: "queue" | "recrop"; key: string; previewUrl: string } | null = queueItem
    ? { source: "queue", key: queueItem.key, previewUrl: queueItem.previewUrl }
    : recropTarget
      ? { source: "recrop", key: recropTarget.key, previewUrl: recropTarget.previewUrl }
      : null;

  useEffect(() => {
    const uploadedSorted = [...images].sort((a, b) => a.position - b.position);
    const desiredKeys = [...uploadedSorted.map((img) => `img:${img.id}`), ...pending.map((p) => `pending:${p.key}`)];
    setOrder((prevOrder) => {
      const stillValid = prevOrder.filter((k) => desiredKeys.includes(k));
      const missing = desiredKeys.filter((k) => !stillValid.includes(k));
      return [...stillValid, ...missing];
    });
  }, [images, pending]);

  useEffect(() => {
    if (!carId || flushingRef.current) return;
    flushingRef.current = true;

    (async () => {
      if (pending.length === 0) {
        onFlushed?.(carId, images);
        flushingRef.current = false;
        return;
      }

      setUploading(true);
      setError(null);

      const remaining = [...pending];
      const uploaded: ReservationCarImage[] = [];

      for (const item of remaining) {
        try {
          let image: ReservationCarImage;
          if (item.existing) {
            image = await createCarImage(carId, { url: item.existing.url, publicId: item.existing.publicId, position: images.length + uploaded.length });
          } else if (item.file) {
            const signature = await getImageUploadSignature(carId);
            const result = await uploadToCloudinary(item.file, signature);
            image = await createCarImage(carId, { url: result.url, publicId: result.publicId, position: images.length + uploaded.length });
            URL.revokeObjectURL(item.previewUrl);
          } else {
            continue;
          }
          uploaded.push(image);
        } catch {
          setError("One or more staged images failed to upload. Please try again.");
          break;
        }
      }

      const finalImages = uploaded.length > 0 ? [...images, ...uploaded] : images;
      if (uploaded.length > 0) {
        onChange(finalImages);
        setPending((prev) => prev.filter((p) => !remaining.slice(0, uploaded.length).some((r) => r.key === p.key)));
      }

      setUploading(false);
      onFlushed?.(carId, finalImages);
      flushingRef.current = false;
    })();
  }, [carId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function commitImage(input: { file: File } | { existing: { url: string; publicId: string } }, key: string) {
    if (!carId) {
      const previewUrl = "file" in input ? URL.createObjectURL(input.file) : input.existing.url;
      setPending((prev) => [
        ...prev,
        { key, previewUrl, file: "file" in input ? input.file : undefined, existing: "existing" in input ? input.existing : undefined },
      ]);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      let image: ReservationCarImage;
      if ("file" in input) {
        const signature = await getImageUploadSignature(carId);
        const uploaded = await uploadToCloudinary(input.file, signature);
        image = await createCarImage(carId, { url: uploaded.url, publicId: uploaded.publicId, position: images.length });
      } else {
        image = await createCarImage(carId, { url: input.existing.url, publicId: input.existing.publicId, position: images.length });
      }
      onChange([...images, image]);
    } catch {
      setError("Couldn't add this image. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const items: CropQueueItem[] = Array.from(files).map((file) => ({
      key: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      previewUrl: URL.createObjectURL(file),
      sourceFile: file,
    }));
    setCropQueue((prev) => [...prev, ...items]);
  }

  function handleLibrarySelect(chosen: MediaLibraryImage[]) {
    const items: CropQueueItem[] = chosen.map((img) => ({
      key: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      previewUrl: img.url,
      sourceExisting: { url: img.url, publicId: img.publicId },
    }));
    setCropQueue((prev) => [...prev, ...items]);
  }

  function handleReCrop(pendingKey: string) {
    const item = pending.find((p) => p.key === pendingKey);
    if (!item) return;
    setRecropTarget({ key: item.key, previewUrl: item.previewUrl });
  }

  function handleCropApply(file: File) {
    if (!activeCrop) return;

    if (activeCrop.source === "queue") {
      const item = cropQueue[0];
      commitImage({ file }, activeCrop.key);
      if (item?.sourceFile) URL.revokeObjectURL(item.previewUrl);
      setCropQueue((prev) => prev.slice(1));
    } else {
      // Re-cropping changes the pixels, so a media-library `existing`
      // reference no longer applies — it becomes a real upload like any
      // other new file, even if it started as a library pick.
      setPending((prev) =>
        prev.map((p) => {
          if (p.key !== activeCrop.key) return p;
          if (p.file) URL.revokeObjectURL(p.previewUrl);
          return { key: p.key, previewUrl: URL.createObjectURL(file), file };
        }),
      );
      setRecropTarget(null);
    }
  }

  function handleCropSkip() {
    const item = cropQueue[0];
    if (!item) return;
    if (item.sourceFile) commitImage({ file: item.sourceFile }, item.key);
    else if (item.sourceExisting) commitImage({ existing: item.sourceExisting }, item.key);
    setCropQueue((prev) => prev.slice(1));
  }

  function handleCropCancel() {
    if (!activeCrop) return;
    if (activeCrop.source === "recrop") {
      setRecropTarget(null);
      return;
    }
    const item = cropQueue[0];
    if (item?.sourceFile) URL.revokeObjectURL(item.previewUrl);
    setCropQueue((prev) => prev.slice(1));
  }

  async function handleDelete(key: string | null) {
    if (!key) return;

    if (key.startsWith("pending:")) {
      const pendingKey = key.slice("pending:".length);
      const item = pending.find((p) => p.key === pendingKey);
      if (item?.file) URL.revokeObjectURL(item.previewUrl);
      setPending((prev) => prev.filter((p) => p.key !== pendingKey));
      setPendingDelete(null);
      return;
    }

    const imageId = key.slice("img:".length);
    if (!carId) return;
    try {
      await deleteCarImage(carId, imageId);
      onChange(images.filter((img) => img.id !== imageId));
    } catch {
      setError("Couldn't delete this image. Please try again.");
    } finally {
      setPendingDelete(null);
    }
  }

  async function persistOrderIfNeeded(nextOrder: string[]) {
    if (!carId) return;

    const updates: { imageId: string; position: number }[] = [];
    nextOrder.forEach((key, index) => {
      if (!key.startsWith("img:")) return;
      const imageId = key.slice("img:".length);
      const current = images.find((img) => img.id === imageId);
      if (current && current.position !== index) updates.push({ imageId, position: index });
    });

    if (updates.length === 0) return;

    try {
      for (const update of updates) {
        await updateCarImage(carId, update.imageId, update.position);
      }
      onChange(images.map((img) => (updates.find((u) => u.imageId === img.id) ? { ...img, position: updates.find((u) => u.imageId === img.id)!.position } : img)));
    } catch {
      setError("Couldn't save the new order. Please refresh and try again.");
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>, key: string) {
    if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    dragState.current = { key, pointerId: e.pointerId };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    let targetKey: string | null = null;
    for (const [key, el] of itemRefs.current.entries()) {
      const rect = el.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        targetKey = key;
        break;
      }
    }

    if (!targetKey || targetKey === drag.key) return;

    setOrder((prev) => {
      const from = prev.indexOf(drag.key);
      const to = prev.indexOf(targetKey!);
      if (from === -1 || to === -1) return prev;
      return arrayMove(prev, from, to);
    });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    dragState.current = null;
    persistOrderIfNeeded(order);
  }

  const slots: Slot[] = order
    .map((key): Slot | null => {
      if (key.startsWith("img:")) {
        const image = images.find((img) => `img:${img.id}` === key);
        return image ? { kind: "uploaded", key, image } : null;
      }
      const pendingKey = key.slice("pending:".length);
      const item = pending.find((p) => p.key === pendingKey);
      return item ? { kind: "pending", key, pending: item } : null;
    })
    .filter((s): s is Slot => s !== null);

  // Whatever's first in `slots` is the primary photo — same image the real
  // CarCard would show, staged or already uploaded.
  const primaryImageUrl = slots.length > 0 ? (slots[0].kind === "uploaded" ? slots[0].image.url : slots[0].pending.previewUrl) : null;

  return (
    <div className="space-y-4">
      {error && <Alert variant="error" title="Image error" message={error} onClose={() => setError(null)} />}

      {!carId && pending.length === 0 && (
        <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          Images are staged locally and will upload automatically once the car is saved.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
          }`}
        >
          <Upload aria-hidden="true" className="h-7 w-7 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">{uploading ? "Uploading..." : "Drag images, or click to upload"}</p>
          <p className="text-xs text-muted-foreground">JPG or PNG</p>
          <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
        </div>

        <button
          type="button"
          onClick={() => setLibraryOpen(true)}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-6 text-center transition-colors hover:border-primary/50"
        >
          <Images aria-hidden="true" className="h-7 w-7 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">Choose from media library</p>
          <p className="text-xs text-muted-foreground">Reuse an existing image</p>
        </button>
      </div>

      <MediaLibraryDialog open={libraryOpen} onClose={() => setLibraryOpen(false)} onSelect={handleLibrarySelect} />

      {slots.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
            Preview card
          </button>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {slots.map((slot, index) => {
              const url = slot.kind === "uploaded" ? slot.image.url : slot.pending.previewUrl;
              return (
                <div
                  key={slot.key}
                  ref={(el) => {
                    if (el) itemRefs.current.set(slot.key, el);
                    else itemRefs.current.delete(slot.key);
                  }}
                  onPointerDown={(e) => handlePointerDown(e, slot.key)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  className="group relative aspect-[4/3] touch-none select-none overflow-hidden rounded-lg border border-border bg-muted"
                >
                  <Image src={url} alt="" fill className="pointer-events-none object-cover" sizes="150px" />

                  {slot.kind === "pending" && (
                    <span className="absolute end-1.5 top-1.5 rounded-full bg-secondary/80 px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                      {slot.pending.existing ? "Reused" : "Pending"}
                    </span>
                  )}

                  {index === 0 && (
                    <span className="absolute start-1.5 top-1.5 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                      <Star aria-hidden="true" className="h-3 w-3" />
                      Primary
                    </span>
                  )}

                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-secondary/70 py-1 text-secondary-foreground opacity-0 transition-opacity group-hover:opacity-100">
                    <GripVertical aria-hidden="true" className="h-3.5 w-3.5" />
                    <span className="text-xs">Drag to reorder</span>
                  </span>

                  {slot.kind === "pending" && (
                    <button
                      type="button"
                      data-no-drag
                      onClick={() => handleReCrop(slot.pending.key)}
                      aria-label="Edit crop"
                      className="absolute end-8 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-secondary/80 text-secondary-foreground opacity-0 transition-opacity hover:bg-primary group-hover:opacity-100"
                    >
                      <Crop aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    data-no-drag
                    onClick={() => setPendingDelete(slot.key)}
                    aria-label="Delete image"
                    className="absolute end-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-secondary/80 text-secondary-foreground opacity-0 transition-opacity hover:bg-destructive group-hover:opacity-100"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ImageCropDialog
        open={activeCrop !== null}
        imageSrc={activeCrop?.previewUrl ?? ""}
        fileName={`car-photo-${activeCrop?.key ?? "image"}.jpg`}
        showSkip={activeCrop?.source === "queue"}
        queuePosition={cropQueue.length > 1 ? `1 of ${cropQueue.length}` : undefined}
        onApply={handleCropApply}
        onSkip={handleCropSkip}
        onCancel={handleCropCancel}
      />

      <CarCardPreviewDialog open={previewOpen} onClose={() => setPreviewOpen(false)} imageUrl={primaryImageUrl} values={previewValues ?? {}} />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this image?"
        description="This will permanently remove the image from the car listing."
        confirmLabel="Delete"
        destructive
        onConfirm={() => handleDelete(pendingDelete)}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
