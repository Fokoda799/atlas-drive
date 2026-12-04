import { Breadcrumb, BreadcrumbItem } from "@/components/ui/breadcrumb";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";

interface LocationBreadcrumbsProps {
  items: BreadcrumbItem[]; // last item should omit `href` — it's the current page
  jsonLdItems: { name: string; url: string }[]; // absolute URLs, including the current page
  className?: string;
}

export function LocationBreadcrumbs({ items, jsonLdItems, className }: LocationBreadcrumbsProps) {
  return (
    <>
      <Breadcrumb items={items} className={className ?? "mb-6"} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(jsonLdItems)) }}
      />
    </>
  );
}
