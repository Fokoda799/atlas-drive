"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Car as CarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CarGalleryProps {
  images: { id: string; url: string; position: number }[];
  alt: string;
}

export function CarGallery({ images, alt }: CarGalleryProps) {
  const t = useTranslations("carDetails.gallery");
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-border bg-muted">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <CarIcon aria-hidden="true" className="h-10 w-10" />
          <span className="text-sm">{t("noImages")}</span>
        </div>
      </div>
    );
  }

  const active = images[activeIndex];
  const goTo = (index: number) => setActiveIndex((index + images.length) % images.length);

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted">
        <Image
          key={active.id}
          src={active.url}
          alt={t("imageAlt", { alt, index: activeIndex + 1 })}
          fill
          priority={activeIndex === 0}
          className="object-cover"
          sizes="(min-width: 1024px) 55vw, 100vw"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label={t("previous")}
              className="absolute inset-y-0 start-2 flex items-center rtl:rotate-180"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-sm hover:bg-surface">
                <ChevronLeft aria-hidden="true" className="h-5 w-5" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label={t("next")}
              className="absolute inset-y-0 end-2 flex items-center rtl:rotate-180"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-sm hover:bg-surface">
                <ChevronRight aria-hidden="true" className="h-5 w-5" />
              </span>
            </button>

            <span className="absolute bottom-2 end-2 rounded-full bg-secondary/80 px-2.5 py-1 font-mono text-xs text-secondary-foreground">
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
              type="button"
              onClick={() => goTo(index)}
              aria-label={t("viewImage", { index: index + 1 })}
              aria-current={index === activeIndex}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                index === activeIndex ? "border-primary" : "border-transparent"
              )}
            >
              <Image src={image.url} alt="" fill className="object-cover" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
