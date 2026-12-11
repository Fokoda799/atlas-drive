"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReservationCar } from "@/lib/types";
import { CustomerFormValues } from "./reservation-customer-form";
import { calculateRentalDays, calculateEstimatedTotal } from "@/lib/reservation-pricing";
import { Money } from "@/components/currency/money";
import { DeliveryCitySlug } from "@/lib/locations";

interface ReservationReviewProps {
  car: ReservationCar;
  pickupLocation: DeliveryCitySlug | null;
  pickupAt: string;
  returnAt: string;
  customer: CustomerFormValues;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
}

export function ReservationReview({
  car,
  pickupLocation,
  pickupAt,
  returnAt,
  customer,
  onBack,
  onSubmit,
  submitting,
}: ReservationReviewProps) {
  const t = useTranslations("reservation.review");
  const tCard = useTranslations("carCard");
  const locale = useLocale();
  const days = calculateRentalDays(pickupAt, returnAt);
  const total = calculateEstimatedTotal(car.pricePerDay, days);

  return (
    <div className="space-y-6 w-3/4">
      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">{t("vehicleHeading")}</h3>
        <Card>
          <CardContent className="text-sm text-foreground">
            <p className="font-medium">
              {car.brand} {car.model}
              {car.year ? ` · ${car.year}` : ""}
            </p>
            <p className="mt-1 text-muted-foreground">
              {tCard(`transmission.${String(car.transmission)}`)} · {tCard(`fuelType.${String(car.fuelType)}`)} ·{" "}
              {tCard("seats", { count: car.seats })}
            </p>
          </CardContent>
        </Card>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">{t("rentalHeading")}</h3>
        <Card>
          <CardContent className="space-y-1.5 text-sm">
            <RowItem label={t("location")} value={pickupLocation} />
            {customer.pickupAddress && <RowItem label={t("pickupAddress")} value={customer.pickupAddress} />}
            <RowItem label={t("pickup")} value={formatDateTime(pickupAt, locale)} />
            <RowItem label={t("return")} value={formatDateTime(returnAt, locale)} />
            <RowItem label={t("duration")} value={t("days", { count: days })} />
          </CardContent>
        </Card>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">{t("customerHeading")}</h3>
        <Card>
          <CardContent className="space-y-1.5 text-sm">
            <RowItem label={t("name")} value={customer.name} />
            <RowItem label={t("phone")} value={customer.phone} />
            {customer.email && <RowItem label={t("email")} value={customer.email} />}
          </CardContent>
        </Card>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-foreground">{t("priceHeading")}</h3>
        <Card>
          <CardContent className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{t("pricePerDay")}</span>
              <span className="font-mono text-foreground"><Money amount={car.pricePerDay} /></span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>{t("days", { count: days })}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 font-semibold text-foreground">
              <span>{t("total")}</span>
              <span className="font-mono"><Money amount={total} /></span>
            </div>
          </CardContent>
        </Card>
      </section>

      <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">{t("disclaimer")}</p>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={submitting}>
          {t("back")}
        </Button>
        <Button onClick={onSubmit} loading={submitting} disabled={submitting}>
          {submitting ? t("submitting") : t("submit")}
        </Button>
      </div>
    </div>
  );
}

function RowItem({ label, value }: { label: string; value: DeliveryCitySlug | string | null }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-medium text-foreground">{value}</span>
    </div>
  );
}

function formatDateTime(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
