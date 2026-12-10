"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { CarImageKind } from "@/lib/types";
import { CarSketch } from "@/components/cars/car-sketch";

interface CarGalleryProps {
  images: {
    id: string;
    url: string;
    position: number;
    kind?: CarImageKind;
    isIllustrative?: boolean;
  }[];
  alt: string;
  category?: string;
}

export function CarGallery({ images, alt, category }: CarGalleryProps) {
  const t = useTranslations("carDetailV2.gallery");
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex];
  const activeIsCutout = active?.kind === "CUTOUT";
  const thumbnails = images.slice(0, 5);

  function handleStageKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (images.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveIndex((index) => (index + images.length - 1) % images.length);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % images.length);
    }
  }

  return (
    <div>
      <div
        role="group"
        aria-label={t("ariaLabel")}
        tabIndex={0}
        onKeyDown={handleStageKeyDown}
        className="car-detail-stage"
      >
        {active ? (
          activeIsCutout ? (
            <>
              {activeIsCutout && (
                <p className="absolute left-6 top-5 z-10 m-0 max-w-[60%] text-sm text-muted-foreground">
                  {t("cutout")}
                </p>
              )}
              <div
                dir="ltr"
                className="absolute bottom-[14px] left-[7%] h-[72%] w-[64%]"
              >
                <Image
                  src={active.url}
                  alt={alt}
                  fill
                  priority={activeIndex === 0}
                  className="object-contain object-left-bottom"
                  sizes="(min-width: 901px) 45vw, 86vw"
                />
              </div>
              <span aria-hidden="true" className="car-detail-road" />
            </>
          ) : (
            <>
              {active.isIllustrative && (
                <p className="absolute left-6 top-5 z-10 m-0 max-w-[60%] text-sm text-muted-foreground">
                  {t("cutout")}
                </p>
              )}
              <Image
                src={active.url}
                alt={t("imageAlt", { alt, index: activeIndex + 1 })}
                fill
                priority={activeIndex === 0}
                className="object-cover"
                sizes="(min-width: 901px) 55vw, 100vw"
              />
            </>
          )
        ) : (
          <>
            <div dir="ltr" className="absolute inset-x-[7%] bottom-[14px]">
              <CarSketch
                category={category}
                variant="silhouette"
                className="w-[64%] max-w-[520px]"
              />
            </div>
            <span aria-hidden="true" className="car-detail-road" />
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="car-detail-thumbnails" role="group" aria-label={t("ariaLabel")}>
          {thumbnails.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={t("viewImage", { index: index + 1 })}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className="car-detail-thumb"
            >
              <Image
                src={image.url}
                alt=""
                fill
                className={cn(
                  image.kind === "CUTOUT" ? "object-contain" : "object-cover",
                )}
                sizes="(min-width: 901px) 12vw, 20vw"
              />
            </button>
          ))}
          {Array.from({ length: 5 - thumbnails.length }, (_, index) => (
            <span key={`empty-${index}`} aria-hidden="true" className="car-detail-thumb-empty" />
          ))}
        </div>
      )}
    </div>
  );
}
