import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import Image from "next/image";
import { analytics } from "@/lib/analytics";

const NAV_LINKS = [
  { key: "cars", href: "cars", split: "/" },
];

const WHATSAPP_NUMBERS = [
  {
    number: "+212 712181985",
    href: "https://wa.me/212712181985",
  },
  {
    number: "+212 645629694",
    href: "https://wa.me/212645629694",
  },
];

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();

  return (
    <footer className="border-t border-white/10 bg-secondary text-secondary-foreground">
      <Container className="flex flex-col gap-8 py-12 sm:flex-row sm:justify-between">
        {/* Brand */}
        <div className="max-w-xs">
          <Image 
            src="/images/footer-logo.png"
            alt="atlas drive"
            width={200}
            height={100}
          />

          <p className="mt-2 text-sm text-secondary-foreground/70">
            {t("description")}
          </p>
        </div>

        {/* Navigation + WhatsApp */}
        <div className="flex flex-wrap gap-12">
          {/* Navigation */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary-foreground/60">
              {t("navigation")}
            </h3>

            <ul className="space-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.key}>
                  <Link
                    href={`/${locale}${link.split}${link.key}`}
                    className="text-sm text-secondary-foreground hover:text-primary"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* WhatsApp */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary-foreground/60">
              {t("whatsapp")}
            </h3>

            <ul className="space-y-2">
              {WHATSAPP_NUMBERS.map((item) => (
                <li key={item.number}>
                  <a
                    onClick={() => {
                      analytics.whatsapp("footer");
                    }}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-secondary-foreground transition-colors hover:text-primary"
                  >
                    <WhatsAppIcon />
                    <span dir="ltr">{item.number}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </footer>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.09 0C5.55 0 .22 5.32.22 11.87c0 2.09.55 4.13 1.59 5.92L.12 24l6.35-1.66a11.84 11.84 0 0 0 5.62 1.43h.01c6.54 0 11.87-5.32 11.87-11.87 0-3.17-1.24-6.15-3.45-8.42ZM12.1 21.77h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.77.99 1.01-3.67-.23-.38a9.84 9.84 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.44-4.43 9.87-9.86 9.87Zm5.41-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}
