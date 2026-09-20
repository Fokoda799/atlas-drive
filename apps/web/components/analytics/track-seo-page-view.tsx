"use client";

import { useEffect } from "react";

import { analytics } from "@/lib/analytics";

interface TrackSeoPageViewProps {
  landingPage: string;
  city?: string;
  location?: string;
  locale: string;
}

export function TrackSeoPageView({
  landingPage,
  city,
  location,
  locale,
}: TrackSeoPageViewProps) {
  useEffect(() => {
    analytics.pageContext({
      page_type: "seo_landing",
      landing_page: landingPage,
      landing_city: city,
      landing_location: location,
      locale,
    });
  }, [
    landingPage,
    city,
    location,
    locale,
  ]);

  return null;
}
