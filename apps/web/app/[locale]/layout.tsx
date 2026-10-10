import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";

import { routing } from "@/i18n/routing";
import { Footer } from "@/components/layouts/footer";

type Locale = (typeof routing.locales)[number];

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Only configured locales are valid; unknown locale prefixes should 404.
export const dynamicParams = false;

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const currentLocale = locale as Locale;
  const messages = (await import(`../../messages/${currentLocale}.json`)).default;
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
        <NextIntlClientProvider
          locale={currentLocale}
          messages={messages}
          now={new Date()}
          timeZone="Africa/Casablanca"
          formats={{}}
        >
          {children}
          <Footer />
        </NextIntlClientProvider>
        
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}
