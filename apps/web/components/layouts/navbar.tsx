"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { LanguageSwitcher } from "./language-switcher";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { getLocalePathname } from "@/lib/seo/alternates";
import { ThemeToggle } from "./theme-toggle";
import { BrandWordmark } from "./brand-wordmark";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const homePath = getLocalePathname(locale, "/");
  const isHomePage = pathname === homePath || pathname === `${homePath}/`;
  // Force a solid header whenever the mobile menu is open — a transparent
  // bar over an opaque dropdown looks broken, and this only matters on
  // phones since the mobile menu never renders at md: and up.
  const glass = !scrolled && isHomePage && !menuOpen;

  const NAV_LINKS = [
    { label: t("cars"), href: getLocalePathname(locale, "/cars") },
    { label: t("howItWorks"), href: "#how-it-works" },
    { label: t("about"), href: getLocalePathname(locale, "/about") },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll while the mobile menu is open — otherwise the page
  // underneath keeps scrolling on touch, which is disorienting and lets
  // the user drag content out from behind an open dropdown.
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close the menu automatically on route change (tapping a link that
  // navigates), so it never stays open behind the new page.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        "pt-[env(safe-area-inset-top)]", // clears the notch/status bar on phones
        glass
          ? "border-b border-transparent bg-transparent"
          : "border-b border-border/60 bg-background/95 shadow-sm backdrop-blur-md"
      )}
    >
      <Container className="flex h-16 items-center justify-between">
        <Link
          href={homePath}
          className={cn(
            "inline-flex min-h-11 items-center rounded-md transition-colors duration-300",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            !glass ? "text-foreground" : "text-secondary-foreground"
          )}
        >
          <BrandWordmark reverseSymbol={glass} />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "relative flex min-h-11 items-center text-sm font-medium transition-colors",
                "after:absolute after:inset-x-0 after:-bottom-1",
                "after:h-0.5 after:w-full after:origin-center",
                "after:scale-x-0 after:bg-primary",
                "after:transition-transform after:duration-200",
                "hover:after:scale-x-100",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                !glass ? "text-foreground" : "text-secondary-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <TrackedContactLink
            href="https://wa.me/212673524015"
            kind="whatsapp"
            uiLocation="navbar"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsapp")}
            className={cn(
              "inline-flex min-h-11 items-center justify-center rounded-md border px-3 text-sm font-medium",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              glass
                ? "border-secondary-foreground/60 text-secondary-foreground hover:bg-secondary-foreground/10"
                : "border-border text-foreground hover:bg-muted"
            )}
          >
            {t("whatsapp")}
          </TrackedContactLink>
          <ThemeToggle className={glass ? "text-secondary-foreground hover:bg-secondary-foreground/10" : undefined} />
          <LanguageSwitcher />
        </div>

        <ThemeToggle
          className={cn(
            "md:hidden",
            glass && "text-secondary-foreground hover:bg-secondary-foreground/10"
          )}
        />

        <button
          type="button"
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-md",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-primary md:hidden",
            !glass ? "text-foreground" : "text-secondary-foreground"
          )}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </Container>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          "overflow-y-auto bg-background transition-[max-height] duration-200 md:hidden",
          menuOpen ? "max-h-[calc(100svh-4rem)] border-t border-border" : "max-h-0 border-none"
        )}
      >
        <nav className="flex flex-col gap-1 px-4 py-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {link.label}
            </Link>
          ))}

          <TrackedContactLink
            href="https://wa.me/212673524015"
            kind="whatsapp"
            uiLocation="navbar"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("whatsapp")}
            className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("whatsapp")}
          </TrackedContactLink>

          <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm text-muted-foreground">{t("language")}</span>
            <LanguageSwitcher />
          </div>
        </nav>
      </div>
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {open ? (
        <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}
