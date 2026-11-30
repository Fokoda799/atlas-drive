"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { RentalDateField } from "@/components/home/rental-date-field";
import { RentalDateTimeModal } from "@/components/home/rental-date-time-modal";
import { analytics } from "@/lib/analytics";
import { getDeliveryCity, DELIVERY_CITIES, DeliveryCitySlug, DeliveryType } from "@/lib/locations";
import { CarCategory } from "@/lib/types";
import { getLocalePathname } from "@/lib/seo/alternates";

interface RequestFormProps {
  selectedCity: DeliveryCitySlug;
  initialSearch?: {
    pickupAt?: string;
    returnAt?: string;
    category?: string;
  };
}

type DateField = "pickup" | "return";

const CAR_CATEGORIES: CarCategory[] = [
  "ECONOMY",
  "COMPACT",
  "SEDAN",
  "SUV",
  "FAMILY",
  "LUXURY",
];

export function RequestForm({ selectedCity, initialSearch }: RequestFormProps) {
  const t = useTranslations("hero");
  const locale = useLocale();
  const router = useRouter();
  const [delivery, setDelivery] = useState<DeliveryType>("airport");
  const [category, setCategory] = useState<CarCategory | "">(() =>
    CAR_CATEGORIES.find((item) => item === initialSearch?.category) ?? "",
  );
  const [pickupAt, setPickupAt] = useState(initialSearch?.pickupAt ?? "");
  const [returnAt, setReturnAt] = useState(initialSearch?.returnAt ?? "");
  const [datePicker, setDatePicker] = useState<DateField | null>(null);

  const city = getDeliveryCity(selectedCity) ?? DELIVERY_CITIES[2];
  const selectedDelivery = city.airportKey ? delivery : "address";
  const validDates =
    pickupAt &&
    returnAt &&
    new Date(returnAt) > new Date(pickupAt);

  function handleDateChange(field: DateField, value: string) {
    if (field === "pickup") {
      setPickupAt(value);
    } else {
      setReturnAt(value);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validDates) return;

    const params = new URLSearchParams({
      pickupCity: city.searchValue,
      pickupAt,
      returnAt,
      delivery: selectedDelivery,
    });

    if (category) params.set("category", category);

    analytics.search({
      search_term: "cars",
      pickup_city: city.searchValue,
      pickup_at: pickupAt,
      return_at: returnAt,
      ui_location: "hero",
    });

    router.push(getLocalePathname(locale, `/cars?${params.toString()}`));
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="request-city"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              {t("cityLabel")}
            </label>
            <input
              id="request-city"
              type="text"
              readOnly
              value={t(city.nameKey)}
              className="h-11 w-full rounded-md border border-border bg-muted px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div>
            <label
              htmlFor="request-delivery"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              {t("deliveryLabel")}
            </label>
            <Select
              id="request-delivery"
              value={selectedDelivery}
              onChange={(event) =>
                setDelivery(event.target.value as DeliveryType)
              }
              className="h-11"
            >
              {city.airportKey && (
                <option value="airport">{t("airportOption")}</option>
              )}
              <option value="address">{t("addressOption")}</option>
            </Select>
          </div>

          <div>
            <label
              htmlFor="request-category"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              {t("carTypeLabel")}
            </label>
            <Select
              id="request-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CarCategory | "")
              }
              className="h-11"
            >
              <option value="">{t("anyCategory")}</option>
              {CAR_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {t(`carCategories.${item}`)}
                </option>
              ))}
            </Select>
          </div>

          <RentalDateField
            label={t("startDateLabel")}
            value={pickupAt}
            placeholder={t("selectStartDate")}
            onClick={() => setDatePicker("pickup")}
            className="min-h-11 rounded-md border border-border bg-background px-3 py-2"
          />
          <RentalDateField
            label={t("endDateLabel")}
            value={returnAt}
            placeholder={t("selectEndDate")}
            onClick={() => setDatePicker("return")}
            error={Boolean(pickupAt && returnAt && !validDates)}
            className="min-h-11 rounded-md border border-border bg-background px-3 py-2"
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button
            type="submit"
            size="lg"
            disabled={!validDates}
            className="min-h-11 flex-1 bg-primary text-primary-foreground"
          >
            {t("submitRequest")}
          </Button>
          <TrackedContactLink
            href="https://wa.me/212673524015"
            kind="whatsapp"
            uiLocation="hero"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsappCta")}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-green-500/10 hover:text-green-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("whatsappCta")}
          </TrackedContactLink>
        </div>
      </form>

      {datePicker && (
        <RentalDateTimeModal
          field={datePicker}
          pickupAt={pickupAt}
          returnAt={returnAt}
          locale={locale}
          onChange={handleDateChange}
          onClose={() => setDatePicker(null)}
        />
      )}
    </>
  );
}
