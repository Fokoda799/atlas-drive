import { AuthProvider } from "@/context/auth-context";

export const metadata = {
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
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
