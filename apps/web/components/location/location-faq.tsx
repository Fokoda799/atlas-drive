"use client";

import { Container } from "@/components/ui/container";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

interface FaqItem {
  question: string;
  answer: string;
}

interface LocationFaqProps {
  heading: string;
  items: FaqItem[];
  variant?: "city" | "home" | "car";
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
              <FaqDisclosure key={item.question} item={item} home />
            ))}
          </div>
        </Container>
      </section>
    );
  } else if (variant === "car") {
    return (
      <section id="faq" className="border-t border-border py-16 sm:py-[88px]">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {heading}
        </h2>
        <div className="border-t border-border mt-5">
          {items.map((item) => (
            <FaqDisclosure key={item.question} item={item} home />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="faq" className="py-10 sm:py-12">
      <Container className="max-w-3xl">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">{heading}</h2>
        <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
          {items.map((item) => (
            <FaqDisclosure key={item.question} item={item} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function FaqDisclosure({
  item,
  home = false,
}: {
  item: FaqItem;
  home?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={cn(home && "border-b border-border")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex w-full items-center justify-between gap-6 text-left text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
          home
            ? "min-h-[64px] py-5 text-xl font-medium tracking-tight"
            : "p-4 text-sm font-medium",
        )}
      >
        <span>{item.question}</span>
        <Plus
          aria-hidden="true"
          className={cn(
            "size-5 shrink-0 text-foreground  transition-all duration-300 motion-reduce:transition-none",
            open && "rotate-45 text-primary",
          )}
        />
      </button>
      <div
        id={panelId}
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <p
            className={cn(
              home
                ? "max-w-[60ch] pb-6 pe-10 text-[17px] leading-7 text-muted-foreground"
                : "px-4 pb-4 text-sm text-muted-foreground",
            )}
          >
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}
