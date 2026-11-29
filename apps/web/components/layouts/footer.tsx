"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Alkalami } from "next/font/google";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";
import { getLocalePathname } from "@/lib/seo/alternates";

const alkalami = Alkalami({ subsets: ["arabic"], weight: "400" });

const NAV_LINKS = [
  { label: "allCars", href: "/location-voiture" },
  { label: "economyCars", href: "/location-voiture/economique" },
  { label: "aboutUs", href: "/about" },
];

const DESTINATION_LINKS = [
  { label: "casablanca", href: "/location-voiture/casablanca" },
  {
    label: "casablancaAirport",
    href: "/location-voiture/aeroport-casablanca-mohammed-v",
  },
  { label: "marrakech", href: "/location-voiture/marrakech" },
  {
    label: "marrakechAirport",
    href: "/location-voiture/aeroport-marrakech-menara",
  },
];

const CONTACT_EMAIL = "social@kelvocars.com";

const WHATSAPP_NUMBERS = [
  {
    number: "+212 673 524 015",
    href: "https://wa.me/212673524015",
  },
  {
    number: "+212 645 629 694",
    href: "https://wa.me/212645629694",
  },
];

// Replace these placeholder URLs with your actual social profiles.
const SOCIAL_LINKS = [
  {
    name: "WhatsApp",
    href: "https://wa.me/212673524015",
    icon: "whatsapp",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/kelvocars/",
    icon: "instagram",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61594892594684",
    icon: "facebook",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@YOUR_CHANNEL",
    icon: "youtube",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@kelvocars?is_from_webapp=1&sender_device=pc",
    icon: "tiktok",
  },
] as const;

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const pathname = usePathname();
  const isArabic = locale === "ar";

  const carsPath = getLocalePathname(locale, "/cars");
  if (pathname === carsPath || pathname?.startsWith(`${carsPath}/`)) return null;

  const bodyTextClass = isArabic
    ? "text-base leading-8"
    : "text-sm leading-6";

  const headingClass = cn(
    "mb-5 text-xs font-bold uppercase text-secondary-foreground/50",
    isArabic ? "tracking-normal" : "tracking-[0.15em]"
  );

  const localizedHref = (path: string) => getLocalePathname(locale, path);

  function EmailIcon() {
    return (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    );
  }

  return (
    <footer className="border-t border-white/10 bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main footer */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link
              href={getLocalePathname(locale, "/")}
              aria-label="Kelvo Cars home"
              className="inline-flex"
            >
              <Image
                src="/images/footer-logo.png"
                alt="Kelvo Cars"
                width={200}
                height={100}
                className="h-auto w-44 object-contain"
              />
            </Link>

            <p className={cn(
              "mt-4 max-w-sm leading-7 text-secondary-foreground/70",
            )}>
              {t("description")}
            </p>

            <p className={cn(
              "mt-4 font-medium text-primary text-2xl leading-10",
              alkalami.className
            )}>
              ختار مزيان، سافر مرتاح
            </p>

            {/* Social media */}
            <div className="mt-6">
              <h3 className={cn(
                "mb-3 font-semibold",
                headingClass
              )}>
                {t("followUs")}
              </h3>

              <div className="flex flex-wrap gap-3">
                {SOCIAL_LINKS.map((social) => (
                  social.icon === "whatsapp" ? (
                    <TrackedContactLink
                      key={social.name}
                      href={social.href}
                      kind="whatsapp"
                      uiLocation="footer"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Kelvo Cars on ${social.name}`}
                      title={social.name}
                      className="flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-secondary-foreground/80 transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <SocialIcon name={social.icon} />
                    </TrackedContactLink>
                  ) : (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Kelvo Cars on ${social.name}`}
                      title={social.name}
                      className="flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-secondary-foreground/80 transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <SocialIcon name={social.icon} />
                    </a>
                  )
                ))}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className={cn(
              "mb-5 text-xs font-bold uppercase tracking-[0.15em] text-secondary-foreground/50",
              headingClass
            )}>
              {t("explore")}
            </h3>

            <ul className="space-y-3">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={localizedHref(item.href)}
                    className="text-sm text-secondary-foreground/75 transition-colors hover:text-primary"
                  >
                    {t(`pages.${item.label}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Destinations */}
          <div className="lg:col-span-3">
            <h3 className={cn(
              "mb-5 text-xs font-bold uppercase tracking-[0.15em] text-secondary-foreground/50",
              headingClass
            )}>
              {t("destinations")}
            </h3>

            <ul className="space-y-3">
              {DESTINATION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={localizedHref(item.href)}
                    className="text-sm text-secondary-foreground/75 transition-colors hover:text-primary"
                  >
                    {t(`locations.${item.label}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className={cn(
            "lg:col-span-3",
            bodyTextClass
          )}>
            <h3 className={cn(
              "mb-5 text-xs font-bold uppercase tracking-[0.15em] text-secondary-foreground/50",
              headingClass
            )}>
              {t("contactUs")}
            </h3>

            <p className={cn(
              "mb-4 text-sm text-secondary-foreground/75",
              bodyTextClass
            )}>
              {t("whatsappEmail")}:
            </p>

            <ul className="space-y-4">
              {WHATSAPP_NUMBERS.map((item) => (
                <li key={item.number}>
                  <TrackedContactLink
                    href={item.href}
                    kind="whatsapp"
                    uiLocation="footer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-sm transition-colors hover:text-primary"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <SocialIcon name="whatsapp" />
                    </span>

                    <span dir="ltr">{item.number}</span>
                  </TrackedContactLink>
                </li>
              ))}

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="group mt-4 flex items-center gap-3 text-sm transition-colors hover:text-primary"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <EmailIcon />
                </span>

                <span className="break-all">{CONTACT_EMAIL}</span>
              </a>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={cn(
          "flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-sm text-secondary-foreground/50 sm:flex-row",
          bodyTextClass
        )}>
          <p>
            © {new Date().getFullYear()} {t("copyright")}
          </p>

          <p>{t("madeForYourJourney")}</p>
        </div>
      </div>
    </footer>
  );
}

type SocialIconName =
  | "whatsapp"
  | "instagram"
  | "facebook"
  | "youtube"
  | "tiktok";

function SocialIcon({ name }: { name: SocialIconName }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true as const,
  };

  switch (name) {
    case "whatsapp":
      return (
        <svg {...common}>
          <path d="M20.52 3.48A11.82 11.82 0 0 0 12.09 0C5.55 0 .22 5.32.22 11.87c0 2.09.55 4.13 1.59 5.92L.12 24l6.35-1.66a11.84 11.84 0 0 0 5.62 1.43h.01c6.54 0 11.87-5.32 11.87-11.87 0-3.17-1.24-6.15-3.45-8.42ZM12.1 21.77h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.77.99 1.01-3.67-.23-.38a9.84 9.84 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.44-4.43 9.87-9.86 9.87Zm5.41-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        </svg>
      );

    case "instagram":
      return (
        <svg {...common}>
          <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
        </svg>
      );

    case "facebook":
      return (
        <svg {...common}>
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V11H7v3h2.8v8h3.7Z" />
        </svg>
      );

    case "youtube":
      return (
        <svg {...common}>
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
        </svg>
      );

    case "tiktok":
      return (
        <svg {...common}>
          <path d="M19.6 6.3a5.2 5.2 0 0 1-3.2-4.5V1h-4.1v15.1a3.1 3.1 0 1 1-2.7-3.1v-4.2a7.3 7.3 0 1 0 6.8 7.3V8.4a9.2 9.2 0 0 0 5.1 1.5V5.8c-.7 0-1.3-.1-1.9-.5Z" />
        </svg>
      );
  }
}
