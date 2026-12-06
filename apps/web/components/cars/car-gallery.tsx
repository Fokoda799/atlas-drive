"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CarImageKind } from "@/lib/types";
import { CarSketch } from "@/components/cars/car-sketch";

interface CarGalleryProps {
  images: {
    id: string;
    url: string;
    position: number;
    kind?: CarImageKind;
  }[];
  alt: string;
  category?: string;
}

export function CarGallery({ images, alt, category }: CarGalleryProps) {
  const t = useTranslations("carDetailV2.gallery");
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const goTo = useCallback(
    (index: number) => setActiveIndex((index + images.length) % images.length),
    [images.length]
  );

  // Keep the active thumbnail scrolled into view as the selection changes,
  // e.g. from arrow-key nav where the user isn't the one who clicked it.
  useEffect(() => {
    thumbRefs.current[activeIndex]?.scrollIntoView({
      behavior: "smooth",
      inline: "nearest",
      block: "nearest",
    });
  }, [activeIndex]);

  // Two-step open/close so the fade-in and fade-out both get to animate —
  // mounting and immediately setting opacity in the same tick would skip
  // the transition on open, and unmounting immediately would skip it on close.
  useEffect(() => {
    if (!lightboxOpen) return;
    const raf = requestAnimationFrame(() => setLightboxVisible(true));
    return () => cancelAnimationFrame(raf);
  }, [lightboxOpen]);

  function closeLightbox() {
    setLightboxVisible(false);
    window.setTimeout(() => setLightboxOpen(false), 200);
  }

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goTo(activeIndex - 1);
      if (e.key === "ArrowRight") goTo(activeIndex + 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, activeIndex, goTo]);

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-[16/10] w-full items-end overflow-hidden border border-border bg-surface px-[7%] pb-8 text-foreground">
        <div dir="ltr" className="w-full">
          <CarSketch category={category} variant="silhouette" className="relative z-10 w-2/3 max-w-[520px]" />
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-5 h-1 bg-[repeating-linear-gradient(to_right,#F28C28_0_14px,transparent_14px_26px)]" />
        <span className="sr-only">{t("noImages")}</span>
      </div>
    );
  }

  const active = images[activeIndex];
  const activeIsCutout = (active.kind ?? "PHOTO") === "CUTOUT";

  return (
    <div>
      <div
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden border border-border",
          activeIsCutout ? "bg-surface" : "bg-muted",
        )}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          dir={activeIsCutout ? "ltr" : undefined}
          aria-label={t("zoom", { index: activeIndex + 1 })}
          className="absolute inset-0 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {/* Keeping images stacked avoids layout shifts when changing photos. */}
          {images.map((image, index) => (
            <Image
              key={image.id}
              src={image.url}
              alt={index === activeIndex ? t("imageAlt", { alt, index: index + 1 }) : ""}
              aria-hidden={index !== activeIndex}
              fill
              priority={index === 0}
              className={cn(
                "pointer-events-none transition-opacity duration-500 ease-out motion-reduce:transition-none",
                (image.kind ?? "PHOTO") === "CUTOUT"
                  ? "object-contain"
                  : "object-cover",
                index === activeIndex ? "opacity-100" : "opacity-0"
              )}
              sizes="(min-width: 1024px) 55vw, 100vw"
            />
          ))}
        </button>
        {activeIsCutout && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-2 h-1 bg-[repeating-linear-gradient(to_right,#F28C28_0_14px,transparent_14px_26px)]"
          />
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label={t("previous")}
              className="absolute inset-y-0 start-2 flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface/90 text-foreground transition-colors hover:bg-surface">
                <ChevronLeft aria-hidden="true" className="h-5 w-5" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label={t("next")}
              className="absolute inset-y-0 end-2 flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface/90 text-foreground transition-colors hover:bg-surface">
                <ChevronRight aria-hidden="true" className="h-5 w-5" />
              </span>
            </button>
            <span className="absolute bottom-2 end-2 rounded-full bg-secondary/80 px-2.5 py-1 font-mono text-xs text-secondary-foreground transition-opacity duration-300">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.id}
              ref={(el) => { thumbRefs.current[index] = el; }}
              type="button"
              onClick={() => goTo(index)}
              aria-label={t("viewImage", { index: index + 1 })}
              aria-current={index === activeIndex}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                index === activeIndex
                  ? "border-primary opacity-100"
                  : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={image.url}
                alt=""
                fill
                className={cn(
                  (image.kind ?? "PHOTO") === "CUTOUT"
                    ? "bg-surface object-contain"
                    : "object-cover",
                )}
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("zoom", { index: activeIndex + 1 })}
          className={cn(
            "fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 transition-opacity duration-200 motion-reduce:transition-none",
            lightboxVisible ? "opacity-100" : "opacity-0"
          )}
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label={t("close")}
            className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-surface/10 text-white transition-colors hover:bg-surface/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className={cn(
              "relative h-full max-h-[85vh] w-full max-w-5xl transition-all duration-200 motion-reduce:transition-none",
              lightboxVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={active.url}
              alt={t("imageAlt", { alt, index: activeIndex + 1 })}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label={t("previous")}
                onClick={(e) => { e.stopPropagation(); goTo(activeIndex - 1); }}
                className="absolute start-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/10 text-white transition-colors hover:bg-surface/20 rtl:rotate-180"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label={t("next")}
                onClick={(e) => { e.stopPropagation(); goTo(activeIndex + 1); }}
                className="absolute end-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/10 text-white transition-colors hover:bg-surface/20 rtl:rotate-180"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
