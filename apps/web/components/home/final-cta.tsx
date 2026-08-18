import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

export async function FinalCta() {
  const t = await getTranslations("finalCta");
  const locale = await getLocale();

  return (
    <section className="bg-secondary py-16 text-secondary-foreground sm:py-20">
      <Container className="flex flex-col items-center gap-4 text-center">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("title")}</h2>
        <p className="max-w-md text-secondary-foreground/80">{t("description")}</p>
        <Link href={`#find-rental`}>
          <Button size="lg">{t("button")}</Button>
        </Link>
      </Container>
    </section>
  );
}
