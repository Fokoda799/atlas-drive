import { CarsPage } from "@/components/cars/cars-page";
import { GetCarsParams } from "@/lib/types";
import { getCarFilters, getCars } from "@/lib/api/cars";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { SimpleFooter } from "@/components/layouts/simple-footer";
import { Metadata } from "next/dist/lib/metadata/types/metadata-interface";
import { getTranslations } from "next-intl/server";
import { buildLocaleAlternates } from "@/lib/seo/alternates";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import type { DeliveryType } from "@/lib/locations";

interface CarsRouteProps {
  searchParams: Promise<GetCarsParams & { delivery?: string }>;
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

export default async function Page({ searchParams }: CarsRouteProps) {
  const { delivery, ...carSearchParams } = await searchParams;
  const [cars, filterOptions] = await Promise.all([
    getCars(carSearchParams),
    getCarFilters(),
  ]);

  console.log("Cars data:", filterOptions);

  return (
    <>
      <SimpleNavbar />
      <main>
        <CarsPage
          cars={cars.data}
          meta={cars.meta}
          initialSearch={carSearchParams}
          filterOptions={filterOptions}
          delivery={delivery === "airport" || delivery === "address" ? delivery as DeliveryType : undefined}
        />
      </main>
      <SimpleFooter />
    </>
  );
}
