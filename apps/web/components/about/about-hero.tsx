import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getLocalePathname } from "@/lib/seo/alternates";

interface AboutHeroProps {
  title: string;
  description: string;
  ctaLabel: string;
  locale: string;
}

export function AboutHero({ title, description, ctaLabel, locale }: AboutHeroProps) {
  return (
    <section className="border-b border-border bg-background py-16 sm:py-20">
      <Container className="max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-4 text-muted-foreground">{description}</p>
        <Link
          href={getLocalePathname(locale, "/cars")}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {ctaLabel}
        </Link>
      </Container>
    </section>
  );
}
