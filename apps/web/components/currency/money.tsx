"use client";

import { useLocale } from "next-intl";
import { useCurrency } from "@/components/providers/currency-provider";
import { BASE_CURRENCY, formatCurrency } from "@/lib/currency";

export function Money({ amount }: { amount: string | number }) {
  const locale = useLocale();
  const { country, currency, rate } = useCurrency();
  const mad = Number(amount);
  if (!Number.isFinite(mad)) return null;
  const madLabel = formatCurrency(mad, BASE_CURRENCY, locale);
  if (country === "MA" || currency === BASE_CURRENCY || rate === 1) return <>{madLabel}</>;
  return <>{formatCurrency(mad * rate, currency, locale)} <span className="text-muted-foreground">≈ {madLabel}</span></>;
}
