import type { Metadata } from "next";
import "./globals.css";

import { AlertProvider } from "@/components/providers/alert-provider";
import { LoadingOverlayProvider } from "@/components/loading/loading-overlay";
import { CurrencyProvider } from "@/components/providers/currency-provider";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Atlas Drive",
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
