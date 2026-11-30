import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { LanguageSwitcher } from "./language-switcher";
import { getLocalePathname } from "@/lib/seo/alternates";
import { ThemeToggle } from "./theme-toggle";
import { BrandWordmark } from "./brand-wordmark";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";

export async function SimpleNavbar() {
  const t = await getTranslations("nav");
  const locale = await getLocale();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href={getLocalePathname(locale, "/")}
          className="inline-flex min-h-11 items-center rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <BrandWordmark />
        </Link>

        <div className="flex items-center gap-3">
          <TrackedContactLink
            href="https://wa.me/212673524015"
            kind="whatsapp"
            uiLocation="navbar"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsapp")}
            className="hidden min-h-11 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:inline-flex"
          >
            {t("whatsapp")}
          </TrackedContactLink>
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </Container>
    </header>
  );
}