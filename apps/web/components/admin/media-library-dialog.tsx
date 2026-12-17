"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMediaLibrary, MediaLibraryImage } from "@/lib/api/cars";
import { ApiError } from "@/lib/api/api-fetch";

interface MediaLibraryDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (images: MediaLibraryImage[]) => void;
}

export function MediaLibraryDialog({ open, onClose, onSelect }: MediaLibraryDialogProps) {
  const [images, setImages] = useState<MediaLibraryImage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) return;
    setImages([]);
    setCursor(null);
    setSelected(new Set());
    loadPage(undefined);
  }, [open]);

  async function loadPage(nextCursor: string | undefined) {
    setLoading(true);
    setError(null);
    try {
      const page = await getMediaLibrary(nextCursor);
      setImages((prev) => (nextCursor ? [...prev, ...page.images] : page.images));
      setCursor(page.nextCursor);
    } catch (error) {
      if (error instanceof ApiError) {
        setError(`${error.message} (HTTP ${error.status}, ${error.code}).`);
      } else {
        setError(
          "Couldn't reach the API while loading the media library. Check that the API service and Cloudinary credentials are configured.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function toggle(publicId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(publicId)) next.delete(publicId);
      else next.add(publicId);
      return next;
    });
  }

  function handleConfirm() {
    const chosen = images.filter((img) => selected.has(img.publicId));
    onSelect(chosen);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden="true" className="absolute inset-0 bg-secondary/60" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Media library"
        className="relative flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-border bg-surface shadow-lg"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border p-4">
          <h2 className="text-base font-semibold text-foreground">Choose from media library</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {error && <p className="mb-3 text-sm text-destructive">{error}</p>}

          {images.length === 0 && !loading && !error && (
            <p className="py-10 text-center text-sm text-muted-foreground">No images found in the media library.</p>
          )}

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {images.map((image) => {
              const isSelected = selected.has(image.publicId);
              return (
                <button
                  key={image.publicId}
                  type="button"
                  onClick={() => toggle(image.publicId)}
                  className={`relative aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                    isSelected ? "border-primary" : "border-transparent hover:border-border"
                  }`}
                >
                  <Image src={image.url} alt="" fill className="object-cover" sizes="150px" />
                  {isSelected && (
                    <span className="absolute inset-0 flex items-center justify-center bg-primary/40">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-4 w-4" />
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {cursor && (
            <div className="mt-4 flex justify-center">
              <Button variant="outline" size="sm" onClick={() => loadPage(cursor)} loading={loading} disabled={loading}>
                Load more
              </Button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-border p-4">
          <p className="text-sm text-muted-foreground">
            {selected.size} selected
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={selected.size === 0}>
              Add selected
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
