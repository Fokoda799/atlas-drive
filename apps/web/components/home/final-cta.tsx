import { Container } from "@/components/ui/container";
import { getTranslations } from "next-intl/server";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";

export async function FinalCta() {
  const t = await getTranslations("homeV2");

  return (
    <section className="border-t border-border bg-secondary py-[72px] text-secondary-foreground">
      <Container className="flex max-w-[1200px] flex-col gap-8 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-10">
        <h2 className="max-w-[14ch] text-[30px] font-semibold leading-[1.05] tracking-tight sm:text-[56px]">
          {t("cta.title")}
        </h2>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a
            href="#find-rental"
            className="inline-flex min-h-[52px] items-center justify-center rounded-[6px] bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary motion-reduce:transition-none"
          >
            {t("cta.primary")}
          </a>
          <TrackedContactLink
            href="https://wa.me/212673524015"
            kind="whatsapp"
            uiLocation="other"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("cta.secondary")}
            className="inline-flex min-h-[52px] items-center justify-center rounded-[6px] border border-secondary-foreground px-6 text-base font-medium text-secondary-foreground transition-colors hover:bg-green-500/10 hover:text-green-500 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-secondary motion-reduce:transition-none"
          >
            {t("cta.secondary")}
          </TrackedContactLink>
        </div>
      </Container>
    </section>
  );
}
