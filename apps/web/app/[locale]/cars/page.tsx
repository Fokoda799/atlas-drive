import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CarsPage } from "@/components/cars/cars-page";
import { LocationBreadcrumbs } from "@/components/location/location-breadcrumbs";
import { FinalCta } from "@/components/home/final-cta";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { SimpleFooter } from "@/components/layouts/simple-footer";
import { getCarFilters, getCars } from "@/lib/api/cars";
import type { GetCarsParams } from "@/lib/types";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import type { DeliveryType } from "@/lib/locations";

interface CarsRouteProps {
  searchParams: Promise<GetCarsParams & { delivery?: string }>;
  params: Promise<{ locale: string }>;
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

const PATH = "/cars";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cars.meta" });
  const alternates = buildLocaleAlternates(PATH, locale);

  return {
    title: t("title"),
    description: t("description"),
    alternates,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: t("title"),
      description: t("description"),
      url: alternates.canonical,
      images: [{ url: `${SITE_URL}/og-image.jpg` }],
    },
  };
}

export default async function Page({ params, searchParams }: CarsRouteProps) {
  const [{ locale }, search] = await Promise.all([params, searchParams]);
  const { delivery: deliveryParam, ...carSearchParams } = search;
  const [cars, filterOptions, breadcrumbT] = await Promise.all([
    getCars(carSearchParams),
    getCarFilters(),
    getTranslations({ locale, namespace: "carsV2.breadcrumb" }),
  ]);
  const delivery: DeliveryType | undefined =
    deliveryParam === "airport" || deliveryParam === "address"
      ? deliveryParam
      : undefined;
  const carsPath = getLocalePathname(locale, PATH);
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: cars.data.map((car, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        name: `${car.brand} ${car.model}`,
        url: `${SITE_URL}${getLocalePathname(locale, `${PATH}/${car.id}`)}`,
      },
    })),
  };

  return (
    <>
      <SimpleNavbar />
      <main>
        <div className="mx-auto max-w-325 px-5 pt-20 sm:px-10">
          <LocationBreadcrumbs
            items={[
              { label: breadcrumbT("home"), href: getLocalePathname(locale, "/") },
              { label: breadcrumbT("cars") },
            ]}
            jsonLdItems={[
              {
                name: breadcrumbT("home"),
                url: `${SITE_URL}${getLocalePathname(locale, "/")}`,
              },
              {
                name: breadcrumbT("cars"),
                url: `${SITE_URL}${carsPath}`,
              },
            ]}
            className="mb-4"
          />
        </div>
        <CarsPage
          cars={cars.data}
          meta={cars.meta}
          filterOptions={filterOptions}
          delivery={delivery}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <div id="final-cta">
          <FinalCta />
        </div>
      </main>
    </>
  );
}
