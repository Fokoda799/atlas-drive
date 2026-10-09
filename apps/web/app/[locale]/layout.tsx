import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";

import { routing } from "@/i18n/routing";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { Footer } from "@/components/layouts/footer";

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

  return {
    title: seo.title,
    description: seo.description,

    alternates: {
      canonical: `${SITE_URL}/${currentLocale}`,

      languages: {
        en: `${SITE_URL}/en`,
        fr: `${SITE_URL}/fr`,
        ar: `${SITE_URL}/ar`,
        "x-default": `${SITE_URL}/en`,
      },
    },

    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: seo.title,
      description: seo.description,
      url: `${SITE_URL}/${currentLocale}`,
      locale: currentLocale,
      images: [
        {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: "Atlas Drive — Car rental in Morocco",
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
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  

  return (
    <html
      lang={currentLocale}
      dir={currentLocale === "ar" ? "rtl" : "ltr"}
      className="h-full antialiased"
    >
      <head>
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="dyF1HfZj fascQ4Z+GvcznA"
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
          {children}
          <Footer />
        </NextIntlClientProvider>
        
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}
