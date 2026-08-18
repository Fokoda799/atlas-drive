import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LanguageSwitcher } from "./language-switcher";

export async function SimpleNavbar() {
  const t = await getTranslations("checkout");

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight text-foreground">
          Atlas Drive
        </Link>

       <LanguageSwitcher />
      </Container>
    </header>
  );
}