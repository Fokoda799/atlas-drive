import type { Metadata } from "next";
import "./globals.css";

import { AlertProvider } from "@/components/providers/alert-provider";
import { LoadingOverlayProvider } from "@/components/loading/loading-overlay";
import { CurrencyProvider } from "@/components/providers/currency-provider";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";



export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
  template: "%s",
  },
  description: "Car rental in Morocco with Atlas Drive.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CurrencyProvider>
      <LoadingOverlayProvider>
        <AlertProvider>{children}</AlertProvider>
      </LoadingOverlayProvider>
    </CurrencyProvider>
  );
}
