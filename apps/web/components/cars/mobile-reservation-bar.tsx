"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Money } from "@/components/currency/money";
import { PublicCarDto } from "@/lib/types";

export function MobileReservationBar({ car }: { car: PublicCarDto }) {
  const t = useTranslations("carDetailV2.reservation");
  const [barHidden, setBarHidden] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const targets = [
      document.getElementById("reserver"),
      document.getElementById("final-cta"),
      document.querySelector("footer"),
    ].filter((target): target is HTMLElement => target instanceof HTMLElement);
    if (targets.length === 0) return;

    const visibleTargets = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleTargets.add(entry.target);
          else visibleTargets.delete(entry.target);
        }
        setBarHidden(visibleTargets.size > 0);
      },
      { threshold: 0.01 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  if (barHidden) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-5 pt-3 backdrop-blur md:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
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
          className="inline-flex min-h-11 shrink-0 items-center justify-center bg-[var(--accent)] px-5 text-sm font-medium text-[var(--on-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
        >
          {t("mobileButton")}
        </a>
      </div>
    </div>
  );
}
