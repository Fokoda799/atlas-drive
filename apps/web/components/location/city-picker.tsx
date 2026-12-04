
"use client";

import { useTranslations } from "next-intl";
import { DELIVERY_CITIES } from "@/lib/locations";
import type { DeliveryCitySlug } from "@/lib/locations";
import { Select } from "@/components/ui/select";

interface CityPickerProps {
  id: string;
  value: DeliveryCitySlug | "" | null;
  onChange: (value: DeliveryCitySlug) => void;
  className?: string;
}

export function CityPicker({
  id,
  value,
  onChange,
  className,
}: CityPickerProps) {
  const t = useTranslations("hero");

  return (
    <Select
      id={id}
      value={value ?? ""}
      searchable
      searchPlaceholder={t("locationPlaceholder")}
      noResultsText={t("noMatchingLocations")}
      aria-label={t("availableLocations")}
      onChange={(event) => {
        const city = event.target.value as DeliveryCitySlug;
        if (city) onChange(city);
      }}
      className={className}
    >
      <option value="" disabled>
        {t("locationPlaceholder")}
      </option>

      {DELIVERY_CITIES.map((city) => (
        <option key={city.slug} value={city.slug}>
          {t(city.nameKey)}
        </option>
      ))}
    </Select>
  );
}
