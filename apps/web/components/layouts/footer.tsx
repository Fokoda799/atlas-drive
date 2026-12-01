"use client";

import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { getLocalePathname } from "@/lib/seo/alternates";
import { FooterContent } from "./footer-content";

export function Footer() {
  const locale = useLocale();
  const pathname = usePathname();
  const carsPath = getLocalePathname(locale, "/cars");

  if (pathname === carsPath || pathname.startsWith(`${carsPath}/`)) return null;

  return <FooterContent />;
}
