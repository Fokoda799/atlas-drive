import Link from "next/link";
import { Container } from "@/components/ui/container";

interface LocationCtaProps {
  heading: string;
  description: string;
  ctaLabel: string;
  href: string;
}

export function LocationCta({ heading, description, ctaLabel, href }: LocationCtaProps) {
  return (
    <section className="bg-secondary py-12 text-secondary-foreground sm:py-16">
      <Container className="flex flex-col items-center gap-3 text-center">
        <h2 className="text-2xl font-bold">{heading}</h2>
        <p className="max-w-md text-secondary-foreground/80">{description}</p>
        <Link
          href={href}
          className="mt-2 inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {ctaLabel}
        </Link>
      </Container>
    </section>
  );
}
