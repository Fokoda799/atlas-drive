import { Container } from "@/components/ui/container";
import { getTranslations } from "next-intl/server";

export async function HowItWorks() {
  const t = await getTranslations("homeV2");

  const steps = [
    { step: "01", key: "one", title: t("steps.items.0.title"), text: t("steps.items.0.text") },
    { step: "02", key: "two", title: t("steps.items.1.title"), text: t("steps.items.1.text") },
    { step: "03", key: "three", title: t("steps.items.2.title"), text: t("steps.items.2.text") },
  ];

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-t border-border py-16 sm:py-[88px]"
    >
      <Container className="max-w-[1200px] px-5 sm:px-10 lg:px-10">
        <div className="mb-8 sm:mb-10">
          <h2 className="text-[28px] font-semibold leading-[1.08] tracking-tight text-foreground sm:text-[44px]">
            {t("steps.title")}
          </h2>
        </div>

        <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-12">
          {steps.map((item) => (
            <li
              key={item.key}
              className="border-s-4 border-dashed border-primary ps-5 sm:border-s-0 sm:border-t-4 sm:ps-0 sm:pt-5"
            >
              <span className="block text-[44px] font-light leading-none tracking-tight text-muted-foreground">
                {item.step}
              </span>
              <h3 className="mb-2 mt-[14px] text-[22px] font-semibold tracking-tight text-foreground">
                {item.title}
              </h3>
              <p className="max-w-[30ch] leading-7 text-muted-foreground">
                {item.text}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
