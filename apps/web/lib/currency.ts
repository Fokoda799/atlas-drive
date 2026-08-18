export const BASE_CURRENCY = "MAD";

export interface CurrencyContextData {
  country: string;
  currency: string;
  rate: number;
}

export function formatCurrency(amount: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: currency === "MAD" ? 0 : 2,
  }).format(amount);
}
