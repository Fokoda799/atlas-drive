"use client";

import { useEffect, useRef, useState } from "react";
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { getCroppedImageFile } from "@/lib/image/crop-image";

interface AspectPreset {
  label: string;
  value: number | undefined; // undefined = no locked ratio, drag any handle independently
}

// "Free" is first and selected by default, per your ask. The two locked
// presets stay as a convenience for snapping to an exact ratio when that's
// actually what you want. "Gallery" is a PLACEHOLDER (3:2) — I still don't
// have CarGallery's source, only the page that renders it. Share that file
// and I'll drop in the real ratio here.
const ASPECT_PRESETS: AspectPreset[] = [
  { label: "Free", value: undefined },
  { label: "Card (8:5)", value: 8 / 5 },
  { label: "Gallery (3:2)", value: 3 / 2 },
];

const DEFAULT_CROP: Crop = { unit: "%", x: 5, y: 5, width: 90, height: 90 };

interface ImageCropDialogProps {
  open: boolean;
  imageSrc: string;
  fileName: string;
  /** Hide when there's no "original" to fall back to (re-cropping an already-staged image). */
  showSkip?: boolean;
  /** e.g. "1 of 5" while working through a multi-file selection. */
  queuePosition?: string;
  onApply: (file: File) => void;
  onSkip?: () => void;
  onCancel: () => void;
}

export function ImageCropDialog({
  open,
  imageSrc,
  fileName,
  showSkip,
  queuePosition,
  onApply,
  onSkip,
  onCancel,
}: ImageCropDialogProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<Crop>(DEFAULT_CROP);
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspectIndex, setAspectIndex] = useState(0); // 0 = "Free"
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  // This dialog stays mounted across an entire multi-file batch — only
  // `imageSrc` changes as the queue advances. Without this, the crop box
  // and preset from photo #1 would carry over onto photo #2, which is
  // rarely what you want.
  useEffect(() => {
    setCrop(DEFAULT_CROP);
    setCompletedCrop(undefined);
    setAspectIndex(0);
    setError(null);
  }, [imageSrc]);

  function handlePresetChange(index: number) {
    setAspectIndex(index);
    const preset = ASPECT_PRESETS[index];
    const img = imgRef.current;
    if (!img || !preset.value) return; // "Free" just unlocks going forward — leaves the current box as-is
    setCrop(centerCrop(makeAspectCrop({ unit: "%", width: 90 }, preset.value, img.width, img.height), img.width, img.height));
  }

  async function handleApply() {
    const img = imgRef.current;
    if (!completedCrop || !img) return;
    setProcessing(true);
    setError(null);
    try {
      // ReactCrop reports the crop box in the *displayed* <img>'s pixel
      // space — whatever CSS size it happens to render at in this dialog —
      // not the photo's real resolution. Scaling by naturalWidth/width
      // converts back to real pixel coordinates so the exported photo
      // stays full quality no matter how the dialog itself is sized.
      const scaleX = img.naturalWidth / img.width;
      const scaleY = img.naturalHeight / img.height;

      const file = await getCroppedImageFile(
        imageSrc,
        {
          x: completedCrop.x * scaleX,
          y: completedCrop.y * scaleY,
          width: completedCrop.width * scaleX,
          height: completedCrop.height * scaleY,
        },
        fileName,
      );
      onApply(file);
    } catch {
      setError("Couldn't crop this image — try 'Skip' to use it as-is.");
    } finally {
      setProcessing(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 p-4">
      <div className="flex w-full max-w-3xl flex-col items-center overflow-hidden rounded-xl border border-border bg-background shadow-xl">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">Adjust photo{queuePosition ? ` — ${queuePosition}` : ""}</h2>
        </div>

        {error && (
          <div className="px-4 pt-3">
            <Alert variant="error" title="Crop failed" message={error} onClose={() => setError(null)} />
          </div>
        )}

        <div className="flex max-h-[22rem] max-w-3/5 items-center justify-center overflow-auto bg-neutral-900 p-2">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(pixelCrop) => setCompletedCrop(pixelCrop)}
            aspect={ASPECT_PRESETS[aspectIndex].value}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageSrc}
              alt=""
              className="max-h-[22rem] w-auto"
            />
          </ReactCrop>
        </div>

        <div className="flex flex-wrap gap-2 px-4 py-3">
          {ASPECT_PRESETS.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetChange(index)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                aspectIndex === index
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/50"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* <div className="flex items-center gap-3">
          <span>−</span>

          <input
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full"
          />

          <span>+</span>
        </div> */}

        <div className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          {showSkip && (
            <Button type="button" variant="outline" onClick={onSkip}>
              Skip — use as-is
            </Button>
          )}
          <Button type="button" loading={processing} disabled={!completedCrop} onClick={handleApply}>
            Use this crop
          </Button>
        </div>
      </div>
    </div>
  );
}
