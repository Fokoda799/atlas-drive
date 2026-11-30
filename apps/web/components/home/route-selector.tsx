"use client";

import { CarFront } from "lucide-react";
import { useTranslations } from "next-intl";
import { DELIVERY_CITIES, DeliveryCitySlug } from "@/lib/locations";

interface RouteSelectorProps {
  selectedCity: DeliveryCitySlug;
  onSelectCity: (city: DeliveryCitySlug) => void;
}

export function RouteSelector({
  selectedCity,
  onSelectCity,
}: RouteSelectorProps) {
  const t = useTranslations("hero");
  const selectedIndex = DELIVERY_CITIES.findIndex(
    (city) => city.slug === selectedCity,
  );

  return (
    <aside className="rounded-2xl bg-secondary p-5 text-secondary-foreground sm:p-6">
      <fieldset>
        <legend className="text-lg font-semibold">{t("routeTitle")}</legend>
        <div className="relative mt-4">
          <div
            aria-hidden="true"
            className="route-rail absolute inset-y-7 start-3.5 border-s-4 border-dashed border-primary"
          />

          <div
            aria-hidden="true"
            className="route-marker absolute start-0 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
            style={{ transform: `translateY(${selectedIndex * 56}px)` }}
          >
            <CarFront size={17} strokeWidth={2.2} />
          </div>

          <div className="relative">
            {DELIVERY_CITIES.map((city) => (
              <label
                key={city.slug}
                className="group relative flex h-14 cursor-pointer items-center justify-between gap-3 rounded-md ps-12 pe-2 focus-within:outline-none"
              >
                <input
                  type="radio"
                  name="delivery-city"
                  value={city.slug}
                  checked={selectedCity === city.slug}
                  onChange={() => onSelectCity(city.slug)}
                  aria-label={t(city.nameKey)}
                  className="peer absolute start-0 top-1/2 z-20 size-8 -translate-y-1/2 cursor-pointer appearance-none rounded-full opacity-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute start-0 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border-2 border-muted bg-secondary transition-colors peer-checked:opacity-0 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-secondary"
                />
                <span className="min-w-0 truncate text-sm font-medium">
                  {t(city.nameKey)}
                </span>
                {city.airportKey && (
                  <span                   className="shrink-0 text-end text-xs text-panel-muted">
                    {t(city.airportKey)}
                  </span>
                )}
              </label>
            ))}
          </div>
        </div>
      </fieldset>
      <p className="mt-4 text-sm leading-6 text-panel-muted">
        {t("deliveryNote")}
      </p>
    </aside>
  );
}
