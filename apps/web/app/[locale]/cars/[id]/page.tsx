import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { CarAvailabilityBadge } from "@/components/cars/car-availability-badge";
import { CarGallery } from "@/components/cars/car-gallery";
import { CarReservationCard } from "@/components/cars/car-reservation-card";
import { MobileReservationBar } from "@/components/cars/mobile-reservation-bar";
import { RelatedCars } from "@/components/cars/related-cars";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { SimpleFooter } from "@/components/layouts/simple-footer";
import { TrackVehicleView } from "@/components/analytics/track-car-view";
import { TrackedContactLink } from "@/components/analytics/tracked-contact-link";
import { getCarById } from "@/lib/api/cars";
import { CITY_CONTENT, type CityPageSlug } from "@/lib/city-content";
import type { PublicCarDto, CarFeature } from "@/lib/types";
import { buildLocaleAlternates, getLocalePathname } from "@/lib/seo/alternates";
import { SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { Container } from "@/components/ui/container";

interface CarDetailsPageProps {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const PATH = "/cars/";
const WHATSAPP_URL = "https://wa.me/212673524015";
const FEATURE_KEYS: Record<CarFeature, `features.${CarFeature}`> = {
  AIR_CONDITIONING: "features.AIR_CONDITIONING",
  BACKUP_CAMERA: "features.BACKUP_CAMERA",
  CRUISE_CONTROL: "features.CRUISE_CONTROL",
  BLUETOOTH: "features.BLUETOOTH",
  START_STOP: "features.START_STOP",
  GPS: "features.GPS",
  PARKING_SENSORS: "features.PARKING_SENSORS",
  USB: "features.USB",
  APPLE_CARPLAY: "features.APPLE_CARPLAY",
  ANDROID_AUTO: "features.ANDROID_AUTO",
  CHILD_SEAT: "features.CHILD_SEAT",
  KEYLESS_ENTRY: "features.KEYLESS_ENTRY",
  AUTOMATIC_CLIMATE_CONTROL: "features.AUTOMATIC_CLIMATE_CONTROL",
};

const ROUTE_STOPS = [
  { slug: "tanger", nameKey: "cities.tanger", airportKey: "airports.ibnBattouta" },
  { slug: "rabat", nameKey: "cities.rabat", airportKey: "airports.rabatSale" },
  { slug: "casablanca", nameKey: "cities.casablanca", airportKey: "airports.mohammedV" },
  { slug: "berrechid", nameKey: "cities.berrechid" },
  { slug: "el-jadida", nameKey: "cities.elJadida" },
  { slug: "marrakech", nameKey: "cities.marrakech", airportKey: "airports.marrakechMenara" },
] as const;

const DESCRIPTION_VARIANTS = [
  "description.variant1",
  "description.variant2",
  "description.variant3",
] as const;

function getCityPagePath(slug: (typeof ROUTE_STOPS)[number]["slug"]): string | null {
  if (slug === "casablanca" || slug === "marrakech") {
    return `/location-voiture/${slug}`;
  }
  const city = CITY_CONTENT[slug as CityPageSlug];
  return city?.ready ? `/location-voiture/${slug}` : null;
}

function preserveQuery(search: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

async function getVisibleDescription(
  car: PublicCarDto,
  locale: string,
  t: Awaited<ReturnType<typeof getTranslations>>,
  tHero: Awaited<ReturnType<typeof getTranslations>>,
  tCar: Awaited<ReturnType<typeof getTranslations>>,
) {
  const custom = {
    fr: car.descriptionFr,
    en: car.descriptionEn,
    ar: car.descriptionAr,
  }[locale as "fr" | "en" | "ar"]?.trim();
  if (custom) return [custom];

  const transmission = tCar(`transmission.${car.transmission}`);
  const fuel = tCar(`fuelType.${car.fuelType}`);
  const category = tHero(`carCategories.${car.category}`);
  const hash = [...car.id].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const variant = DESCRIPTION_VARIANTS[hash % DESCRIPTION_VARIANTS.length];
  const paragraphs = [
    t(variant, {
      brand: car.brand,
      model: car.model,
      category,
      seats: car.seats,
      transmission,
      fuel,
    }),
  ];

  if (car.year !== null) paragraphs.push(t("description.year", { year: car.year }));
  if (car.features.length > 0) {
    const features = car.features.map((feature) => t(FEATURE_KEYS[feature])).join(", ");
    paragraphs.push(t("description.features", { features }));
  }
  paragraphs.push(t("description.coverage"));
  return paragraphs;
}

export async function generateMetadata({ params }: CarDetailsPageProps): Promise<Metadata> {
  const { id, locale } = await params;
  const car = await getCarById(id);
  if (!car) notFound();

  const t = await getTranslations({ locale, namespace: "carDetailV2" });
  const tCar = await getTranslations({ locale, namespace: "carCard" });
  const segment = car.slug || car.id;
  const canonicalPath = `${PATH}${segment}`;
  const alternates = buildLocaleAlternates(canonicalPath, locale);
  const year = car.year ? String(car.year) : "";
  const title = t("meta.title", { brand: car.brand, model: car.model, year })
    .replace(/\s+/g, " ")
    .trim();
  const description = t("meta.description", {
    brand: car.brand,
    model: car.model,
    price: car.pricePerDay,
    transmission: tCar(`transmission.${car.transmission}`),
    fuel: tCar(`fuelType.${car.fuelType}`),
    seats: car.seats,
  });
  const realPhoto = (car.images ?? [])
    .filter((image) => (image.kind ?? "PHOTO") === "PHOTO" && !(image.isIllustrative ?? false))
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
      ...(realPhoto ? { images: [{ url: realPhoto.url }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(realPhoto ? { images: [realPhoto.url] } : {}),
    },
  };
}

export default async function CarDetailsPage({ params, searchParams }: CarDetailsPageProps) {
  const { id, locale } = await params;
  const search = await searchParams;
  const car = await getCarById(id);
  if (!car) notFound();

  if (car.slug && id === car.id && car.slug !== id) {
    permanentRedirect(
      `${getLocalePathname(locale, `${PATH}${car.slug}`)}${preserveQuery(search)}`,
    );
  }

  const t = await getTranslations({ locale, namespace: "carDetailV2" });
  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tCar = await getTranslations({ locale, namespace: "carCard" });
  const segment = car.slug || car.id;
  const canonicalPath = `${PATH}${segment}`;
  const canonicalUrl = `${SITE_URL}${getLocalePathname(locale, canonicalPath)}`;
  const allImages = car.images ?? [];
  const photos = allImages
    .filter((image) => (image.kind ?? "PHOTO") === "PHOTO")
    .sort((a, b) => a.position - b.position);
  const realPhotos = photos.filter((image) => !(image.isIllustrative ?? false));
  const cutout = allImages
    .filter((image) => image.kind === "CUTOUT")
    .sort((a, b) => a.position - b.position)[0];
  const galleryImages = photos.length > 0 ? photos : cutout ? [cutout] : [];
  const descriptionParagraphs = await getVisibleDescription(car, locale, t, tHero, tCar);
  const shownDescription = descriptionParagraphs.join(" ");
  const year = car.year ? String(car.year) : "";
  const heading = t("heading", { brand: car.brand, model: car.model, year })
    .replace(/\s+/g, " ")
    .trim();
  const category = tHero(`carCategories.${car.category}`);
  const transmission = tCar(`transmission.${car.transmission}`);
  const fuel = tCar(`fuelType.${car.fuelType}`);

  const specItems = [
    { key: "seats", label: t("specs.seats"), value: String(car.seats) },
    { key: "transmission", label: t("specs.transmission"), value: transmission },
    { key: "fuel", label: t("specs.fuel"), value: fuel },
    { key: "doors", label: t("specs.doors"), value: String(car.doors) },
    ...(car.year !== null
      ? [{ key: "year", label: t("specs.year"), value: String(car.year) }]
      : []),
  ];

  const featureLabels = car.features.map((feature) => t(FEATURE_KEYS[feature]));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${car.brand} ${car.model}${car.year ? ` ${car.year}` : ""}`,
    brand: { "@type": "Brand", name: car.brand },
    model: car.model,
    vehicleModelDate: car.year ?? undefined,
    vehicleTransmission: transmission,
    fuelType: fuel,
    seatingCapacity: car.seats,
    image: realPhotos.map((image) => image.url),
    description: shownDescription,
    url: canonicalUrl,
    offers: {
      "@type": "Offer",
      priceCurrency: "MAD",
      price: car.pricePerDay,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: car.pricePerDay,
        priceCurrency: "MAD",
        unitCode: "DAY",
      },
      seller: { "@id": `${SITE_URL}/#auto-rental` },
    },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("breadcrumb.home"), item: `${SITE_URL}${getLocalePathname(locale, "/")}` },
      { "@type": "ListItem", position: 2, name: t("breadcrumb.cars"), item: `${SITE_URL}${getLocalePathname(locale, "/cars")}` },
      { "@type": "ListItem", position: 3, name: `${car.brand} ${car.model}`, item: canonicalUrl },
    ],
  };

  return (
    <>
      <SimpleNavbar />
      <main className="pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <Container className="max-w-[1200px] px-5 pt-4 sm:px-6 lg:px-10">
          <TrackVehicleView car={car} uiLocation="vehicle_detail" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
          />

          <nav aria-label={t("breadcrumb.label")} className="mb-5 text-sm text-muted-foreground">
            <ol className="flex min-h-8 flex-wrap items-center gap-2">
              <li><Link className="rounded-sm hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" href={getLocalePathname(locale, "/")}>{t("breadcrumb.home")}</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link className="rounded-sm hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" href={getLocalePathname(locale, "/cars")}>{t("breadcrumb.cars")}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">{car.brand} {car.model}</li>
            </ol>
          </nav>

          <header className="pb-6">
            <p className="mb-2 text-sm text-muted-foreground">{category}</p>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h1 className="text-[clamp(2.25rem,4.6vw,3.75rem)] font-semibold leading-[1.04] tracking-tight text-foreground">
                {heading}
              </h1>
              <CarAvailabilityBadge availability={car.availability} />
            </div>
            <p className="mt-4 max-w-3xl text-lg text-muted-foreground">{t("deliveryLine")}</p>
          </header>

          <div className="grid grid-cols-1 items-start gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section aria-label={t("gallery.ariaLabel")} className="min-w-0 lg:col-start-1 lg:row-start-1">
              {realPhotos.length > 0 ? (
                <p className="mb-3 text-sm text-muted-foreground">{t("gallery.realPhotos")}</p>
              ) : (
                <p className="mb-3 text-sm text-muted-foreground">
                  {photos.length > 0 || cutout
                    ? t("gallery.cutout")
                    : t("gallery.noImages")}
                </p>
              )}
              <CarGallery
                images={galleryImages}
                alt={`${car.brand} ${car.model}`}
                category={car.category}
              />
              {realPhotos.length === 0 && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {t("gallery.askPhotos")}{" "}
                  <TrackedContactLink
                    href={WHATSAPP_URL}
                    kind="whatsapp"
                    uiLocation="vehicle_detail"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-sm text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t("gallery.askPhotosLink")}
                  </TrackedContactLink>
                  .
                </p>
              )}
            </section>

            <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-5">
              <CarReservationCard
                car={car}
                pricePerDay={car.pricePerDay}
                initialLocation={typeof search.location === "string" ? search.location : typeof search.pickupCity === "string" ? search.pickupCity : undefined}
                initialPickupAt={typeof search.pickupAt === "string" ? search.pickupAt : undefined}
                initialReturnAt={typeof search.returnAt === "string" ? search.returnAt : undefined}
                delivery={search.delivery === "address" ? "address" : "airport"}
              />
            </aside>

            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              <dl className="my-8 grid grid-cols-2 border-y border-border sm:grid-cols-3 lg:grid-cols-5">
                {specItems.map((item) => (
                  <div key={item.key} className="border-b border-border py-4 pe-3 last:border-b-0 sm:border-b-0 sm:py-5 sm:pe-4 sm:[&:nth-child(n+4)]:border-t lg:border-t-0 lg:pe-5">
                    <dt className="text-sm text-muted-foreground">{item.label}</dt>
                    <dd className="mt-1 text-lg font-medium text-foreground">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <section className="border-t border-border pt-10" aria-labelledby="car-description-heading">
                <h2 id="car-description-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {t("description.heading", { brand: car.brand, model: car.model })}
                </h2>
                <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {descriptionParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
              </section>

              <section className="mt-12 border-t border-border pt-10" aria-labelledby="equipment-heading">
                <h2 id="equipment-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {t("equipment.heading")}
                </h2>
                {featureLabels.length > 0 ? (
                  <ul className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                    {featureLabels.map((label, index) => (
                      <li key={`${car.features[index]}-${label}`} className="flex min-h-12 items-center gap-3 border-b border-border py-3 text-foreground">
                        <Check aria-hidden="true" className="h-5 w-5 shrink-0 text-[#F28C28]" />
                        {label}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-muted-foreground">{t("equipment.none")}</p>
                )}
              </section>

              <section className="mt-12 border-t border-border pt-10" aria-labelledby="route-heading">
                <h2 id="route-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {t("route.heading")}
                </h2>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{t("route.description")}</p>
                <div className="relative mt-8">
                  <span aria-hidden="true" className="absolute inset-x-[8%] top-2 hidden h-1 bg-[repeating-linear-gradient(to_right,#F28C28_0_12px,transparent_12px_24px)] sm:block" />
                  <ul className="relative grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
                    {ROUTE_STOPS.map((stop) => {
                      const cityPath = getCityPagePath(stop.slug);
                      const name = tHero(stop.nameKey);
                      return (
                        <li key={stop.slug} className="flex min-h-16 items-center gap-3 border-b border-border py-3 sm:flex-col sm:items-center sm:justify-start sm:border-0 sm:pt-0 sm:text-center">
                          <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-[#F28C28] sm:mb-2 sm:h-4 sm:w-4" />
                          {cityPath ? (
                            <Link href={getLocalePathname(locale, cityPath)} className="min-h-11 rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                              {name}
                            </Link>
                          ) : (
                            <span className="min-h-11 content-center font-medium text-foreground">{name}</span>
                          )}
                          <span className="text-sm text-muted-foreground">
                            {"airportKey" in stop ? tHero(stop.airportKey) : t("route.address")}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>

              <section className="mt-12 border-t border-border pt-10" aria-labelledby="before-heading">
                <h2 id="before-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{t("before.heading")}</h2>
                <dl className="mt-5 border-t border-border">
                  {(["driver", "payment", "contract", "insurance"] as const).map((key) => (
                    <div key={key} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[200px_1fr] sm:gap-5">
                      <dt className="font-medium text-foreground">{t(`before.${key}`)}</dt>
                      <dd className="text-muted-foreground">{t(`before.${key}Fact`)}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="mt-12 border-t border-border pt-10" aria-labelledby="faq-heading">
                <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {t("faq.heading", { brand: car.brand, model: car.model })}
                </h2>
                <div className="mt-5 border-t border-border">
                  {(["delivery", "payment", "driver", "photos"] as const).map((key) => (
                    <details key={key} className="group border-b border-border">
                      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 text-start text-lg font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
                        {t(`faq.${key}Question`)}
                        <span aria-hidden="true" className="shrink-0 text-2xl font-light text-muted-foreground group-open:text-[#F28C28]">+</span>
                      </summary>
                      <p className="max-w-3xl pb-5 pe-8 leading-relaxed text-muted-foreground">{t(`faq.${key}Answer`)}</p>
                    </details>
                  ))}
                </div>
              </section>

              <div className="mt-12">
                <RelatedCars currentCar={car} />
              </div>

              <section className="mt-14 border-y border-border bg-surface px-5 py-8 sm:px-8 sm:py-10" aria-labelledby="closing-heading">
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <h2 id="closing-heading" className="max-w-[14ch] text-3xl font-semibold leading-tight tracking-tight text-foreground">
                    {t("closing.heading")}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <Link href="#reserver" className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#F28C28] px-5 font-medium text-[#0B1220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] focus-visible:ring-offset-2">
                      {t("closing.request")}
                    </Link>
                    <TrackedContactLink href={WHATSAPP_URL} kind="whatsapp" uiLocation="vehicle_detail" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-md border border-foreground px-5 font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      {t("closing.whatsapp")}
                    </TrackedContactLink>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </Container>
      </main>
      <SimpleFooter />
      <MobileReservationBar car={car} />
    </>
  );
}
