import { SITE_URL, SITE_NAME } from "./site";

interface BreadcrumbEntry {
  name: string;
  url: string;
}

interface CarOfferInput {
  name: string;
  price: string;
  currency: string;
  url: string;
}

interface OrganizationInput {
  pageUrl: string;
  foundingYear: number;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbEntry[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Deliberately minimal — no address, phone, coordinates, opening hours, or
// rating, since none of that is real/confirmed business data yet per the
// brief. Only name, url, and service area (a true statement, not a
// fabricated one) are included. Add the rest once the business data
// actually exists rather than inventing it now.
export function buildLocalBusinessJsonLd(areaServed: string, pageUrl?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: SITE_NAME,
    url: `${SITE_URL}${pageUrl || ""}`,
    areaServed: {
      "@type": "City",
      name: areaServed,
    },
  };
}

export function buildCarOffersJsonLd(cars: CarOfferInput[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: cars.map((car, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: car.name,
        url: car.url,
        offers: {
          "@type": "Offer",
          price: car.price,
          priceCurrency: car.currency,
        },
      },
    })),
  };
}

export function buildOrganizationJsonLd({ pageUrl, foundingYear }: OrganizationInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: pageUrl,
    foundingDate: `${foundingYear}`,
    areaServed: {
      "@type": "Country",
      name: "Morocco",
    },
  };
}