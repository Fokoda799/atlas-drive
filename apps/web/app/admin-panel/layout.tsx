import type { Metadata } from "next";
import "../globals.css";

import { AuthProvider } from "@/context/auth-context";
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
  description: "Car rental in Morocco with Kelvo Cars.",
  robots: { index: false, follow: false },
};

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body data-ga-id={gaId}>
        <CurrencyProvider>
          <LoadingOverlayProvider>
            <AlertProvider>
              <AuthProvider>{children}</AuthProvider>
            </AlertProvider>
          </LoadingOverlayProvider>
        </CurrencyProvider>
      </body>
    </html>
  )
}
