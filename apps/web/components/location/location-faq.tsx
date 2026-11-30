import { Container } from "@/components/ui/container";

interface FaqItem {
  question: string;
  answer: string;
}

interface LocationFaqProps {
  heading: string;
  items: FaqItem[];
}

export function LocationFaq({ heading, items }: LocationFaqProps) {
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
