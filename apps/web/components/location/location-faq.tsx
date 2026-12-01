import { Container } from "@/components/ui/container";
import { Plus } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

interface LocationFaqProps {
  heading: string;
  items: FaqItem[];
  variant?: "city" | "home";
}

export function LocationFaq({
  heading,
  items,
  variant = "city",
}: LocationFaqProps) {
  if (variant === "home") {
    return (
      <section id="faq" className="border-t border-border py-16 sm:py-[88px]">
        <Container className=" px-5 sm:px-10 lg:px-10">
          <h2 className="mb-8 text-[28px] font-semibold leading-[1.08] tracking-tight text-foreground sm:mb-10 sm:text-[44px]">
            {heading}
          </h2>
          <div className="border-t border-border">
            {items.map((item) => (
              <details
                key={item.question}
                className="group border-b border-border"
              >
                <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-medium tracking-tight text-foreground marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary">
                  <span>{item.question}</span>
                  <Plus
                    className="size-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-[60ch] pb-6 pe-10 text-[17px] leading-7 text-muted-foreground">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section id="faq" className="py-10 sm:py-12">
      <Container className="max-w-3xl">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">{heading}</h2>
        <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
          {items.map((item) => (
            <details key={item.question} className="group p-4">
              <summary className="cursor-pointer list-none text-sm font-medium text-foreground marker:content-none">
                {item.question}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
