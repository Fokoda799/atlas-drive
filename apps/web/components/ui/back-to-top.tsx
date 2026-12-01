
"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById("final-cta");

    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0.2,
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches
            ? "auto"
            : "smooth",
        });
      }}
      className="
        fixed bottom-6 right-6 z-50
        flex size-12 items-center justify-center
        rounded-full bg-primary text-primary-foreground
        shadow-lg
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-xl
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-primary
        focus-visible:ring-offset-2
        animate-in fade-in slide-in-from-bottom-3
      "
    >
      <ArrowUp size={21} strokeWidth={2.5} />
    </button>
  );
}
