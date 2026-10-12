"use client";

import { analytics } from "@/lib/analytics";
import type { AnalyticsUiLocation } from "@/lib/analytics/events";

interface TrackedContactLinkProps {
  href: string;
  kind: "whatsapp" | "phone";
  uiLocation: AnalyticsUiLocation;
  className?: string;
  target?: string;
  rel?: string;
  title?: string;
  "aria-label"?: string;
  children: React.ReactNode;
}

export function TrackedContactLink({
  href,
  kind,
  uiLocation,
  className,
  target,
  rel,
  title,
  "aria-label": ariaLabel,
  children,
}: TrackedContactLinkProps) {
  function handleClick() {
    if (kind === "whatsapp") {
      analytics.whatsapp(uiLocation);
    } else {
      analytics.phone(uiLocation);
    }
  }

  return (
    <a
      href={href}
      className={className}
      target={target}
      rel={rel}
      title={title}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
