import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";

import { routing } from "@/i18n/routing";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

type Locale = (typeof routing.locales)[number];

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const currentLocale = locale as Locale;

  const messages = (await import(
    `../../messages/${currentLocale}.json`
  )).default;

  const seo = messages.SEO.home;

  const alternateLanguages: Record<string, string> = {};

  for (const language of routing.locales) {
    alternateLanguages[language] =
      language === routing.defaultLocale
        ? SITE_URL
        : `${SITE_URL}/${language}`;
  }

  return {
    title: seo.title,
    description: seo.description,

    alternates: {
      canonical:
        currentLocale === routing.defaultLocale
          ? SITE_URL
          : `${SITE_URL}/${currentLocale}`,

      languages: {
        en: `${SITE_URL}/en`,
        fr: `${SITE_URL}/fr`,
        ar: `${SITE_URL}/ar`,
        "x-default": SITE_URL,
      },
    },

    openGraph: {
      type: "website",
      siteName: "Atlas Drive",
      title: seo.title,
      description: seo.description,
      url:
        currentLocale === routing.defaultLocale
          ? SITE_URL
          : `${SITE_URL}/${currentLocale}`,
      locale: currentLocale,
      images: [
        {
          url: "/images/og-atlas-drive.jpg",
          width: 1200,
          height: 630,
          alt: "Atlas Drive - Car Rental in Morocco",
        },
      ],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const currentLocale = locale as Locale;
  const messages = await getMessages();

  return (
    <html
      lang={currentLocale}
      dir={currentLocale === "ar" ? "rtl" : "ltr"}
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
