import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";
import "../globals.css";

import { routing } from "@/i18n/routing";
import { Footer } from "@/components/layouts/footer";
import { AlertProvider } from "@/components/providers/alert-provider";
import { LoadingOverlayProvider } from "@/components/loading/loading-overlay";
import { CurrencyProvider } from "@/components/providers/currency-provider";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { Readex_Pro, Reem_Kufi } from "next/font/google";
import { BackToTop } from "@/components/ui/back-to-top";

type Locale = (typeof routing.locales)[number];

const reemKufi = Reem_Kufi({
  subsets: ["latin", "arabic"],
  variable: "--font-title",
  display: "swap",
});

const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-readex-pro",
  display: "swap",
});

const themeInitializationScript = `(() => {
  const savedTheme = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("theme="))
    ?.slice("theme=".length);

  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
  }
})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s",
  },
  description: "Car rental in Morocco with Kelvo Cars.",
};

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
      className={`h-full antialiased ${readexPro.variable} ${reemKufi.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="theme-initialization" strategy="beforeInteractive">
          {themeInitializationScript}
        </Script>
      </head>
      <body className="min-h-full flex flex-col">
        <CurrencyProvider>
          <LoadingOverlayProvider>
            <AlertProvider>
              <NextIntlClientProvider
                locale={currentLocale}
                messages={messages}
                now={new Date()}
                timeZone="Africa/Casablanca"
                formats={{}}
              >
                {children}
                <BackToTop />
                <Footer />
              </NextIntlClientProvider>
              {gaId && <GoogleAnalytics gaId={gaId} />}
            </AlertProvider>
          </LoadingOverlayProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
