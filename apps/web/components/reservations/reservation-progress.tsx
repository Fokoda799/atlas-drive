"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface ReservationProgressProps {
  currentStep: 1 | 2 | 3 ;
}

export function ReservationProgress({ currentStep }: ReservationProgressProps) {
  const t = useTranslations("reservation.steps");
  const steps: { step: 1 | 2 | 3 ; label: string }[] = [
    { step: 1, label: t("rentalDetails") },
    { step: 2, label: t("customerInfo") },
    { step: 3, label: t("review") },
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface/80 p-3 shadow-sm backdrop-blur-sm">
      <ol className="flex flex-wrap items-center gap-2 sm:gap-3" aria-label={t("progressLabel")}>
        {steps.map((item, index) => {
          const state = item.step < currentStep ? "done" : item.step === currentStep ? "current" : "upcoming";
          return (
            <li key={item.step} className="flex items-center gap-2 sm:gap-3">
              <div className={cn(
                "flex items-center gap-2 rounded-full border px-2.5 py-2 text-sm font-medium transition-all",
                state === "done" && "border-primary/30 bg-primary/10 text-primary",
                state === "current" && "border-primary bg-primary/10 text-foreground shadow-sm",
                state === "upcoming" && "border-border bg-background text-muted-foreground"
              )}>
                <span
                  aria-current={state === "current" ? "step" : undefined}
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                    state === "done" && "bg-primary text-primary-foreground",
                    state === "current" && "bg-foreground text-background",
                    state === "upcoming" && "bg-muted text-muted-foreground"
                  )}
                >
                  {state === "done" ? <CheckIcon /> : item.step}
                </span>
                <span>{item.label}</span>
              </div>
              {index < steps.length - 1 && <span aria-hidden="true" className="h-px w-6 bg-border sm:w-8" />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8.5l3.2 3.2L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
