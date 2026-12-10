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
    <header className="fixed inset-x-0 top-0 z-50 h-[var(--navbar-h)] border-b border-border bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href={getLocalePathname(locale, "/")}
          className="inline-flex min-h-11 items-center rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <BrandWordmark />
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle className="border border-border text-foreground bg-background hover:bg-surface"/>
          <LanguageSwitcher />
        </div>
      </Container>
    </header>
  );
}