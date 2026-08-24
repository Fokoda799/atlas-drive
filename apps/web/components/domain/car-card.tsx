"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ZapIcon, SettingsIcon, UsersIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PublicCarDto } from "@/lib/types";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Money } from "@/components/currency/money";
import { navigate } from "next/dist/client/components/segment-cache/navigation";

interface CarCardProps {
  car: PublicCarDto;
  copy: {
    available: string;
    unavailable: string;
    perDay: string;
    petrol: string;
    diesel: string;
    hybrid: string;
    electric: string;
    automatic: string;
    manual: string;
    seats: string;
    viewCar: string;
    noImage: string;
  };
  pickupAt?: string | null;
  returnAt?: string | null;
  pickupCity?: string | null;
}

const reserveButtonClasses =
  "inline-flex items-center justify-center rounded-md border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 aria-disabled:pointer-events-none aria-disabled:opacity-50";

export function CarCard({ car, copy, pickupAt, returnAt, pickupCity }: CarCardProps) {
  const t = useTranslations("carCard");
  const locale = useLocale();
  const navigate = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const reserveParams = new URLSearchParams({ carId: car.id });
  if (pickupCity) reserveParams.set("pickupCity", pickupCity);
  if (pickupAt) reserveParams.set("pickupAt", pickupAt);
  if (returnAt) reserveParams.set("returnAt", returnAt);

  const availableImages = useMemo(() => {
    const images = car.images ?? [];
    return images.length > 0 ? images : [{ id: "placeholder", url: "", position: 0 }];
  }, [car.images]);

  useEffect(() => {
    if (availableImages.length <= 1 || !isHovered) return;

    const interval = window.setInterval(() => {
      setActiveImageIndex((current) => (current + 1) % availableImages.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [availableImages.length, isHovered]);

  const fuelLabel: Record<PublicCarDto["fuelType"], string> = {
    PETROL: copy.petrol,
    DIESEL: copy.diesel,
    HYBRID: copy.hybrid,
    ELECTRIC: copy.electric,
  };

  const transmissionLabel =
    car.transmission === "AUTOMATIC" ? copy.automatic : copy.manual;

  const currentImage = availableImages[activeImageIndex];
  const noBadge = !car.availability;

  return (
    <Card
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate.push(`/${locale}/cars/${car.id}`)}
      className={cn(
        "group relative w-full overflow-hidden rounded-2xl border border-border cursor-pointer bg-surface shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl",
        !noBadge && !car.availability?.available && "opacity-75 grayscale-[0.3]"
      )}
    >
      <div className="relative aspect-8/5 overflow-hidden bg-neutral-100">
        {currentImage.url ? (
          <Image
            src={currentImage.url}
            alt={`${car.brand} ${car.model}`}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-sm text-neutral-400">
            {copy.noImage}
          </div>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

        <div className="absolute left-4 top-4">
          {!noBadge && <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-sm",
              car.availability?.available
                ? "bg-emerald-500/90"
                : "bg-neutral-600/90"
            )}
          >
            {car.availability?.available ? copy.available : copy.unavailable}
          </span>}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h3 className="text-xl font-bold tracking-tight text-white drop-shadow-md">
            {car.brand} {car.model}
          </h3>
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/80 px-5 py-4">
        <SpecItem
          icon={<ZapIcon className="h-4 w-4" />}
          label={fuelLabel[car.fuelType]}
        />

        <div className="h-4 w-px bg-neutral-200" />

        <SpecItem
          icon={<SettingsIcon className="h-4 w-4" />}
          label={transmissionLabel}
        />

        <div className="h-4 w-px bg-neutral-200" />

        <SpecItem
          icon={<UsersIcon className="h-4 w-4" />}
          label={copy.seats.replace("{count}", String(car.seats))}
        />
      </div>

      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-mono tracking-tight text-neutral-900">
            <Money amount={car.pricePerDay} />
          </span>

          <span className="text-sm font-medium text-neutral-400">
            {copy.perDay}
          </span>
        </div>

        <Link
          href={
            car.availability?.available || noBadge
              ? `/${locale}/cars/reserve?${reserveParams.toString()}`
              : "#"
          }
          onClick={(e) => {
            e.stopPropagation();

            if (!car.availability?.available && !noBadge) {
              e.preventDefault();
            }
          }}
          aria-disabled={!car.availability?.available && !noBadge}
          tabIndex={car.availability?.available || noBadge ? 0 : -1}
          className={reserveButtonClasses}
        >
          {t("reserve")}
        </Link>
      </div>
    </Card>
  );
}

function SpecItem({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-neutral-500">
      {icon}

      <span className="text-xs font-medium sm:text-sm">{label}</span>
    </div>
  );
}
