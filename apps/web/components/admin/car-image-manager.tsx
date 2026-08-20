"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, GripVertical, Star } from "lucide-react";
import { ReservationCarImage } from "@/lib/types";
import { getImageUploadSignature, uploadToCloudinary, createCarImage, updateCarImage, deleteCarImage } from "@/lib/api/car-images";
import { ConfirmDialog } from "./confirm-dialog";
import { Alert } from "@/components/ui/alert";

interface CarImageManagerProps {
  carId: string;
  images: ReservationCarImage[];
  onChange: (images: ReservationCarImage[]) => void;
}

export function CarImageManager({ carId, images, onChange }: CarImageManagerProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sorted = [...images].sort((a, b) => a.position - b.position);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      for (const file of Array.from(files)) {
        const signature = await getImageUploadSignature(carId);
        const uploaded = await uploadToCloudinary(file, signature);
        const image = await createCarImage(carId, {
          url: uploaded.url,
          publicId: uploaded.publicId,
          position: images.length,
        });
        onChange([...images, image]);
      }
    } catch {
      setError("One or more images failed to upload. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(imageId: string | null) {
    if (!imageId) return;
    try {
      await deleteCarImage(carId, imageId);
      onChange(images.filter((img) => img.id !== imageId));
    } catch {
      setError("Couldn't delete this image. Please try again.");
    } finally {
      setPendingDelete(null);
    }
  }

  async function handleReorder(imageId: string, newPosition: number) {
    try {
      await updateCarImage(carId, imageId, newPosition);
      // Reflect optimistically — a full reload would also work, but this
      // keeps the visible order responsive without re-fetching.
      const reordered = sorted.map((img) =>
        img.id === imageId ? { ...img, position: newPosition } : img
      );
      onChange(reordered);
    } catch {
      setError("Couldn't reorder images. Please refresh and try again.");
    }
  }

  return (
    <div className="space-y-4">
      {error && <Alert variant="error" title="Image error" message={error} onClose={() => setError(null)} />}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        }`}
      >
        <Upload aria-hidden="true" className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">{uploading ? "Uploading..." : "Drag images here, or click to browse"}</p>
        <p className="text-xs text-muted-foreground">JPG or PNG</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {sorted.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {sorted.map((image, index) => (
            <div
              key={image.id}
              draggable
              onDragStart={() => setDraggedId(image.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId && draggedId !== image.id) {
                  handleReorder(draggedId, index);
                }
                setDraggedId(null);
              }}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted"
            >
              <Image src={image.url} alt="" fill className="object-cover" sizes="150px" />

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

              <button
                type="button"
                onClick={() => setPendingDelete(image.id)}
                aria-label="Delete image"
                className="absolute end-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-secondary/80 text-secondary-foreground opacity-0 transition-opacity hover:bg-destructive group-hover:opacity-100"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this image?"
        description="This will permanently remove the image from the car listing."
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
            if (pendingDelete) {
            handleDelete(pendingDelete);
            }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}