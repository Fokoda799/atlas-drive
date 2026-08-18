import { Container } from "@/components/ui/container";
import { useTranslations } from "next-intl";

const TRUST_ITEMS = [
    "flexible",
    "transparent",
    "easy",
    "local",
  ];


export function TrustStrip() {

  const t = useTranslations("trustStrip");

  return (
    <section className="border-b border-border bg-surface">
      <Container className="flex flex-wrap justify-center gap-x-14 gap-y-3 py-6">
        {TRUST_ITEMS.map((item) => (
          <span key={item} className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span aria-hidden="true" className="text-success">✓</span>
            {t(item)}
          </span>
        ))}
      </Container>
    </section>
  );
}
