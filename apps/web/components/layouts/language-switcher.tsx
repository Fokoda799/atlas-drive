"use client";

import { useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname } from "../../i18n/navigation";
import { routing } from "@/i18n/routing";
import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const LOCALES = [
  { code: "en", label: "English", short: "EN" },
  { code: "fr", label: "Français", short: "FR" },
  { code: "ar", label: "العربية", short: "AR" },
] as const;

export function LanguageSwitcher({ placement = "bottom" }: { placement?: "top" | "bottom" }) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const active = LOCALES.find((item) => item.code === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    function onClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function handleChange(nextLocale: (typeof routing.locales)[number]) {
    setOpen(false);
    if (nextLocale === locale) return;

    const destination = new URL(
      getPathname({ locale: nextLocale, href: pathname }),
      window.location.origin
    );
    destination.search = window.location.search;
    destination.hash = window.location.hash;
    window.location.assign(destination);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("languageSelectorLabel")}
        className={cn(
          "flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        )}
      >
        <Globe aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
        {active.short}
      </button>

      {open && (
        <div
          role="listbox"
          className={cn(
            "absolute end-0 z-50 w-40 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-lg",
            placement === "top" ? "bottom-full mb-2" : "top-full mt-2"
          )}
        >
          {LOCALES.map((item) => (
            <button
              key={item.code}
              type="button"
              role="option"
              aria-selected={item.code === locale}
              onClick={() => handleChange(item.code)}
              className={cn(
                "flex min-h-11 w-full items-center justify-between px-3 text-start text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                item.code === locale ? "font-semibold text-foreground" : "text-muted-foreground"
              )}
            >
              {item.label}
              {item.code === locale && <Check aria-hidden="true" className="h-4 w-4 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
