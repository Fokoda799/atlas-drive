import { Container } from "@/components/ui/container";
import { getTranslations } from "next-intl/server";

export async function WhyKelvoCars() {
  const t = await getTranslations("homeV2");

  const features = [
    { key: "delivery", title: t("why.items.0.title"), text: t("why.items.0.text") },
    { key: "terms", title: t("why.items.1.title"), text: t("why.items.1.text") },
    { key: "reply", title: t("why.items.2.title"), text: t("why.items.2.text") },
    { key: "arrival", title: t("why.items.3.title"), text: t("why.items.3.text") },
  ];

  return (
    <section className="border-t border-border py-16 ">
      <Container className="max-w-[1200px] px-5 sm:px-10 lg:px-10">
        <div className="mb-8 sm:mb-10">
          <h2 className="text-[28px] font-semibold leading-[1.08] tracking-tight text-foreground sm:text-[44px]">
            {t("why.title")}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-x-[72px] sm:grid-cols-2">
          {features.map((feature) => (
            <article key={feature.key} className="border-t border-border pt-[22px]">
              <h3 className="mb-1.5 text-[22px] font-semibold tracking-tight text-foreground">
                {feature.title}
              </h3>
              <p className="max-w-[42ch] text-[17px] leading-7 text-muted-foreground">
                {feature.text}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
