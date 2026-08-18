"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { ReservationCar } from "@/lib/types";
import { Money } from "@/components/currency/money";

interface ReservationCarSummaryProps {
  car: ReservationCar;
}

export function ReservationCarSummary({ car }: ReservationCarSummaryProps) {
  const t = useTranslations("carCard");
  const tr = useTranslations("reservation.rentalDetails");
  const image = car.images[0];

  return (
    <Card className="w-full overflow-hidden border border-border bg-surface shadow-sm">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted sm:w-52 sm:shrink-0">
          {image ? (
            <Image src={image.url} alt={`${car.brand} ${car.model}`} fill className="object-cover" sizes="208px" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
              {t("noImage")}
            </div>
          )}
        </div>

        <CardContent className="flex-1 space-y-3 p-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Vehicle</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                {car.brand} {car.model}
              </h3>
            </div>
            <div className="rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary">
              {car.year ?? "New"}
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            {t(`transmission.${String(car.transmission).toLowerCase()}`)} · {t(`fuelType.${String(car.fuelType).toLowerCase()}`)} ·{" "}
            {t("seats", { count: car.seats })}
            {car.airConditioning ? ` · ${tr("airConditioning")}` : ""}
          </p>

          <div className="flex items-baseline gap-2 border-t border-border pt-3">
            <span className="text-2xl font-semibold text-foreground"><Money amount={car.pricePerDay} /></span>
            <span className="text-sm text-muted-foreground">{t("perDay")}</span>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
