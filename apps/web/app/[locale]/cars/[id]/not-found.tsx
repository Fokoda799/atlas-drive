import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { CarFront } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { getLocalePathname } from "@/lib/seo/alternates";

export default async function CarNotFound() {
  const t = await getTranslations("carDetails.notFound");
  const locale = await getLocale();

  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <CarFront aria-hidden="true" className="mb-4 h-12 w-12 text-muted-foreground" />
      <h1 className="text-xl font-semibold text-foreground">{t("title")}</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">{t("description")}</p>
      <Button className="mt-6">
        <Link href={getLocalePathname(locale, "/cars")}>{t("backToCars")}</Link>
      </Button>
    </Container>
  );
}
