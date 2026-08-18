"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { BASE_CURRENCY, type CurrencyContextData } from "@/lib/currency";

const CACHE_KEY = "atlas-drive-currency";
const CACHE_TTL = 12 * 60 * 60 * 1000;
const fallback: CurrencyContextData = { country: "MA", currency: BASE_CURRENCY, rate: 1 };
const CurrencyContext = createContext<CurrencyContextData>(fallback);

function getCachedCurrency(): CurrencyContextData | null {
  if (typeof window === "undefined") return null;
  try {
    const cached = window.localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const parsed = JSON.parse(cached) as { expiresAt: number; data: CurrencyContextData };
    return parsed.expiresAt > Date.now() ? parsed.data : null;
  } catch {
    return null;
  }
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CurrencyContextData>(() => getCachedCurrency() ?? fallback);

  useEffect(() => {
    if (getCachedCurrency()) return;

    fetch("/api/currency", { signal: AbortSignal.timeout(5_000) })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((next: CurrencyContextData) => {
        if (!next.currency || !Number.isFinite(next.rate) || next.rate <= 0) return;
        setData(next);
        window.localStorage.setItem(CACHE_KEY, JSON.stringify({ data: next, expiresAt: Date.now() + CACHE_TTL }));
      })
      .catch(() => undefined);
  }, []);

  const value = useMemo(() => data, [data]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
