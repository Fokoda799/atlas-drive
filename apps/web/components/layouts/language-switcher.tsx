"use client";

import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "../../i18n/navigation";
import { routing } from "@/i18n/routing";
import { useTransition } from "react";

const LOCALES = [
  { code: "en", label: "English", short: "EN" },
  { code: "fr", label: "Français", short: "FR" },
  { code: "ar", label: "العربية", short: "AR" },
] as const;

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function handleChange(nextLocale: string) {
    if (nextLocale === locale) return;

    const query = Object.fromEntries(searchParams.entries());

    startTransition(() => {
      router.replace({ pathname, query }, {
        locale: nextLocale as (typeof routing.locales)[number],
      });
    });
  }

  return (
    <select
      value={locale}
      disabled={isPending}
      onChange={(event) => handleChange(event.target.value)}
      aria-label="Select language"
      className="rounded-md border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus:ring-2 focus:ring-primary disabled:opacity-50"
    >
      {LOCALES.map((item) => (
        <option key={item.code} value={item.code}>
          {item.short}
        </option>
      ))}
    </select>
  );
}
