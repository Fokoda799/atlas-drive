"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Money } from "@/components/currency/money";
import { PublicCarDto } from "@/lib/types";

export function MobileReservationBar({ car }: { car: PublicCarDto }) {
  const t = useTranslations("carDetailV2.reservation");
  const [reservationVisible, setReservationVisible] = useState(false);

  useEffect(() => {
    const reservation = document.getElementById("reserver");
    if (!reservation || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setReservationVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(reservation);
    return () => observer.disconnect();
  }, []);

  if (reservationVisible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-5 pt-3 backdrop-blur md:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xl font-medium leading-none tracking-tight text-foreground">
            <Money amount={car.pricePerDay} />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t("mobilePerDay")}</p>
        </div>
        <a
          href="#reserver"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById("reserver")?.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
              block: "start",
            });
          }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-[#F28C28] px-5 text-sm font-medium text-[#0B1220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] focus-visible:ring-offset-2"
        >
          {t("mobileButton")}
        </a>
      </div>
    </div>
  );
}
