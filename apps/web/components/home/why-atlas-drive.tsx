import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { getTranslations } from "next-intl/server";

export async function WhyAtlasDrive() {
  const t = await getTranslations("whyAtlasDrive");

  const features = [
    {
      key: "flexible",
      title: t("features.flexible.title"),
      description: t("features.flexible.description"),
    },
    {
      key: "transparent",
      title: t("features.transparent.title"),
      description: t("features.transparent.description"),
    },
    {
      key: "simple",
      title: t("features.simple.title"),
      description: t("features.simple.description"),
    },
    {
      key: "local",
      title: t("features.local.title"),
      description: t("features.local.description"),
    },
  ];

  return (
    <section className="border-t border-border bg-surface py-16 sm:py-20">
      <Container>
        <div className="mb-10 max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("title")}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.key}>
              <CardContent className="space-y-2">
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
