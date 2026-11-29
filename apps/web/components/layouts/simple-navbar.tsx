import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LanguageSwitcher } from "./language-switcher";
import Image from "next/image";
import { getLocalePathname } from "@/lib/seo/alternates";

export async function SimpleNavbar() {
  const t = await getTranslations("checkout");
  const locale = await getLocale();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background">
      <Container className="flex h-16 items-center justify-between">
        <Link href={getLocalePathname(locale, "/")} className="text-lg font-bold tracking-tight text-foreground">
          <Image 
            src="/images/logo.png"
            alt="Kelvo Cars"
            width={165}
            height={35}
          />
        </Link>

       <LanguageSwitcher />
      </Container>
    </header>
  );
}