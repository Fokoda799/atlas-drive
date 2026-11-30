import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { HeroSearch } from "./hero-search";

interface HeroProps {
  initialSearch?: {
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
    category?: string;
  };
}

export async function Hero({ initialSearch }: HeroProps) {
  const t = await getTranslations("hero");

  return (
    <section
      className="border-b border-border bg-background pt-24 pb-12  sm:pb-16"
      id="find-rental"
    >
      <Container>
        <HeroSearch
          initialSearch={initialSearch}
          header={
            <div className="max-w-2xl">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl xl:text-5xl">
                {t("title")}
              </h1>
              <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {t("description")}
              </p>
            </div>
          }
        />
      </Container>
    </section>
  );
}
