import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";

export async function SimpleFooter() {
  const t = await getTranslations("checkout");

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted-foreground sm:flex-row">
        <span>{t("copyright", { year: new Date().getFullYear() })}</span>
        {/* <div className="flex items-center gap-5">
          <Link href="#" className="hover:text-foreground">
            {t("terms")}
          </Link>
          <Link href="#" className="hover:text-foreground">
            {t("privacy")}
          </Link>
        </div> */}
      </Container>
    </footer>
  );
}
