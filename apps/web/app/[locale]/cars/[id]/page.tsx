import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CarGallery } from "@/components/cars/car-gallery";
import { CarSpecs, type SpecItem } from "@/components/cars/car-specs";
import { CarAvailabilityBadge } from "@/components/cars/car-availability-badge";
import { CarReservationCard } from "@/components/cars/car-reservation-card";
import { RelatedCars } from "@/components/cars/related-cars";
import { getCarById } from "@/lib/api/cars";
import { PublicCarDto } from "@/lib/types";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { SimpleFooter } from "@/components/layouts/simple-footer";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { TrackVehicleView } from "@/components/analytics/track-car-view";

interface CarDetailsPageProps {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ location?: string; pickupAt?: string; returnAt?: string; delivery?: "airport" | "address" }>;
}

const PATH = "/cars/";

export async function generateMetadata({ params }: CarDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const car = await getCarById(id);
  const { locale } = await params;
  if (!car) notFound();
  const t = await getTranslations({ locale, namespace: "carDetails.meta" });
  const alternates = buildLocaleAlternates(PATH+id, locale);

  const title = `${car.brand} ${car.model}${car.year ? ` ${car.year}` : ""} | ${SITE_NAME}`;
  const description = t("description", {
    brand: car.brand,
    model: car.model,
    price: car.pricePerDay,
    transmission: car.transmission === "AUTOMATIC" ? "Automatic" : "Manual",
    fuelType: car.fuelType.toLowerCase(),
    seats: car.seats,
  });
  const openGraphPhoto = (car.images ?? [])
    .filter(
      (image) =>
        (image.kind ?? "PHOTO") === "PHOTO" && !(image.isIllustrative ?? false),
    )
    .sort((a, b) => a.position - b.position)[0];

  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: alternates.canonical,
      images: [{ url: openGraphPhoto?.url ?? `${SITE_URL}/og-image.jpg` }],
    },
  };
}

export default async function CarDetailsPage({ params, searchParams }: CarDetailsPageProps) {
  const { id } = await params;
  const search = await searchParams;
  const t = await getTranslations("carDetails");
  const tCard = await getTranslations("carCard");
  const locale = await getLocale();
  const tCarsV2 = await getTranslations({ locale, namespace: "carsV2" });

  const car = await getCarById(id);
  if (!car) notFound();

  const images = car.images ?? [];
  const photoImages = images
    .filter((image) => (image.kind ?? "PHOTO") === "PHOTO")
    .sort((a, b) => a.position - b.position);
  const cutoutImages = images
    .filter((image) => image.kind === "CUTOUT")
    .sort((a, b) => a.position - b.position);
  const galleryImages = photoImages.length > 0 ? photoImages : cutoutImages.slice(0, 1);
  const hasRealPhotos = photoImages.some(
    (image) => !(image.isIllustrative ?? false),
  );
  const showingCutoutFallback = photoImages.length === 0 && galleryImages.length > 0;

  const fuelLabel: Record<PublicCarDto["fuelType"], string> = {
    PETROL: "petrol",
    DIESEL: "diesel",
    HYBRID: "hybrid",
    ELECTRIC: "electric",
  };

  const specs: SpecItem[] = [
    { key: "transmission", icon: "transmission", label: tCard("transmission_label"), value: tCard(`transmission.${car.transmission}`) },
    { key: "fuel", icon: "fuel", label: tCard("fuelType_label"), value: tCard(`fuelType.${fuelLabel[car.fuelType].toUpperCase()}`) },
    { key: "seats", icon: "seats", label: tCard("seats_label"), value: String(car.seats) },
    ...(car.year ? [{ key: "year", icon: "year" as const, label: t("specs.year"), value: String(car.year) }] : []),
  ];

  return (
    <>
      <SimpleNavbar />
      <Container className="py-8 mt-12">
        <TrackVehicleView
          car={car}
          uiLocation="vehicle_detail"
        />
        <Breadcrumb
          className="mb-6"
          items={[
            { label: t("breadcrumb.home"), href: getLocalePathname(locale, "/") },
            { label: t("breadcrumb.cars"), href: getLocalePathname(locale, "/cars") },
            { label: `${car.brand} ${car.model}` },
          ]}
        />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
          <div>
            {(hasRealPhotos || showingCutoutFallback) && (
              <p className="mb-3 text-sm text-muted-foreground">
                {showingCutoutFallback
                  ? tCarsV2("card.illustrative")
                  : tCarsV2("detail.realPhotos")}
              </p>
            )}
            <CarGallery images={galleryImages} alt={`${car.brand} ${car.model}`} />
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {car.brand} {car.model}
                  {car.year ? <span className="text-muted-foreground"> · {car.year}</span> : null}
                </h1>
              </div>
              <CarAvailabilityBadge availability={car.availability} />
            </div>
            <div className="mt-6 lg:hidden">
              <CarReservationCard
                car={car}
                pricePerDay={car.pricePerDay}
                initialLocation={search.location}
                initialPickupAt={search.pickupAt}
                initialReturnAt={search.returnAt}
                delivery={search.delivery}
              />
            </div>
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <CarReservationCard
                car={car}
                pricePerDay={car.pricePerDay}
                initialLocation={search.location}
                initialPickupAt={search.pickupAt}
                initialReturnAt={search.returnAt}
                delivery={search.delivery}
              />
            </div>
          </aside>
        </div>

        <section className="mt-8 w-full">
          <h2 className="mb-4 text-lg font-semibold text-foreground">{t("specsHeading")}</h2>
          <CarSpecs items={specs} />
        </section>

        <div className="mt-12">
          <RelatedCars currentCar={car} />
        </div>
      </Container>
      <SimpleFooter />
    </>
  );
}
