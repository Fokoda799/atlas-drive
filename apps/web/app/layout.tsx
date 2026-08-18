import type { Metadata } from "next";
import "./globals.css";

import { AlertProvider } from "@/components/providers/alert-provider";
import { LoadingOverlayProvider } from "@/components/loading/loading-overlay";
import { CurrencyProvider } from "@/components/providers/currency-provider";

export const metadata: Metadata = {
  title: "Atlas Drive",
  description: "Find the right car for your trip.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <CurrencyProvider><LoadingOverlayProvider><AlertProvider>{children}</AlertProvider></LoadingOverlayProvider></CurrencyProvider>
      </body>
    </html>
  );
}
