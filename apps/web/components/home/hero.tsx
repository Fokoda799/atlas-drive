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
      className="border-b border-border bg-background pb-16 pt-20 sm:pb-16 sm:pt-20 lg:pb-24 lg:pt-20"
      id="find-rental"
    >
      <Container className="px-5 sm:px-10 lg:px-10">
        <HeroSearch
          initialSearch={initialSearch}
          header={
            <div className="">
              <h1 className="text-3xl text-center font-semibold leading-snug sm:leading-[1.08] tracking-tight text-foreground sm:text-xl xl:text-5xl">
                {t("title")}
              </h1>
              <p className="hidden lg:block mt-6 lg:text-[19px] text-sm leading-[1.55] text-muted-foreground">
                {t("description")}
              </p>
            </div>
          }
        />
      </Container>
    </section>
  );
}
