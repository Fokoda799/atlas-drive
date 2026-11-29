import { Container } from "@/components/ui/container";
import { ReactNode } from "react";

interface LocationSectionProps {
  heading: string;
  children: ReactNode;
  tone?: "default" | "muted";
}

export function LocationSection({ heading, children, tone = "default" }: LocationSectionProps) {
  return (
    <section className={tone === "muted" ? "bg-muted/40 py-10 sm:py-12" : "py-10 sm:py-12"}>
      <Container className="max-w-3xl">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">{heading}</h2>
        <div className="prose-content mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {children}
        </div>
      </Container>
    </section>
  );
}
