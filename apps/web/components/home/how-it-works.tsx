import { Container } from "@/components/ui/container";
import { getTranslations } from "next-intl/server";

export async function HowItWorks() {
  const t = await getTranslations("howItWorks");

  const steps = [
    { step: "01", key: "one", title: t("steps.one.title"), description: t("steps.one.description") },
    { step: "02", key: "two", title: t("steps.two.title"), description: t("steps.two.description") },
    { step: "03", key: "three", title: t("steps.three.title"), description: t("steps.three.description") },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
      <Container>
        <div className="mb-10 max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("title")}
          </h2>
        </div>

        <ol className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
          {steps.map((item, index) => (
            <li key={item.key} className="relative pl-14 sm:pl-0">
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-5 top-10 h-[calc(100%+1rem)] w-px bg-border sm:hidden"
                />
              )}
              <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-surface font-mono text-sm font-semibold text-foreground sm:static sm:mb-3">
                {item.step}
              </span>
              <h3 className="font-semibold text-foreground">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
