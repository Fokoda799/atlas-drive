import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { BASE_CURRENCY, type CurrencyContextData } from "@/lib/currency";

const DAY = 60 * 60 * 24;

async function currencyForCountry(country: string) {
  const response = await fetch(`https://restcountries.com/v3.1/alpha/${country}?fields=currencies`, { next: { revalidate: DAY } });
  if (!response.ok) return null;
  const result = await response.json() as { currencies?: Record<string, unknown> }[];
  return Object.keys(result[0]?.currencies ?? {})[0] ?? null;
}

async function madRate(currency: string) {
  const response = await fetch(`https://api.frankfurter.dev/v2/rate/MAD/${currency}`, { next: { revalidate: DAY } });
  if (!response.ok) return null;
  const result = await response.json() as { rate?: number };
  return typeof result.rate === "number" && result.rate > 0 ? result.rate : null;
}

export async function GET() {
  const requestHeaders = await headers();
  const country = (requestHeaders.get("x-vercel-ip-country") ?? requestHeaders.get("cf-ipcountry") ?? "MA").toUpperCase();
  if (country === "MA") return NextResponse.json<CurrencyContextData>({ country, currency: BASE_CURRENCY, rate: 1 }, { headers: { "Cache-Control": "private, max-age=43200" } });

  try {
    const currency = await currencyForCountry(country);
    const rate = currency ? await madRate(currency) : null;
    if (currency && rate) return NextResponse.json<CurrencyContextData>({ country, currency, rate }, { headers: { "Cache-Control": "private, max-age=43200" } });
  } catch { /* Currency display must never block the site. */ }

  return NextResponse.json<CurrencyContextData>({ country: "MA", currency: BASE_CURRENCY, rate: 1 }, { headers: { "Cache-Control": "private, max-age=3600" } });
}
