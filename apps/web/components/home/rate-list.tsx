import type { ComponentType } from "react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { apiFetch } from "@/lib/api/api-fetch";
import type { CarCategory, PublicCarDto } from "@/lib/types";
import { getLocalePathname } from "@/lib/seo/alternates";
import { CarSketch } from "../cars/car-sketch";

const RATE_CATEGORIES = [
  "ECONOMY",
  "SUV",
  "FAMILY",
  "COMPACT",
] as const satisfies readonly CarCategory[];
const RATE_CATEGORY_SET = new Set<CarCategory>(RATE_CATEGORIES);

const PUBLIC_CARS_LIMIT = 50;

export async function RateList() {
  let cars: PublicCarDto[];
  let totalCars: number | null;

  try {
    const response = await apiFetch<PublicCarDto[]>(
      `/cars?page=1&limit=${PUBLIC_CARS_LIMIT}`,
      { next: { revalidate: 3600 }, skipAuth: true },
    );
    if (!Array.isArray(response.data)) {
      console.warn("[RateList] Public cars response did not contain a car list.");
      return null;
    }

    cars = response.data;
    totalCars =
      typeof response.meta?.total === "number" ? response.meta.total : null;
  } catch (error) {
    console.warn("[RateList] Could not fetch the public car list.", error);
    return null;
  }

  if (cars.length === 0) {
    console.warn("[RateList] Public car list is empty.");
    return null;
  }

  // if (totalCars !== null && totalCars > cars.length) {
  //   console.warn(
  //     `[RateList] Public car list is incomplete (${cars.length} of ${totalCars}); hiding rates to avoid showing incorrect minimums.`,
  //   );
  //   return null;
  // }

  const cheapestPrices = new Map<CarCategory, number>();
  for (const car of cars) {
    const price = Number(car.pricePerDay);
    if (
      !RATE_CATEGORY_SET.has(car.category) ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      continue;
    }

    const currentPrice = cheapestPrices.get(car.category);
    if (currentPrice === undefined || price < currentPrice) {
      cheapestPrices.set(car.category, price);
    }
  }

  const rows = RATE_CATEGORIES.flatMap((category) => {
    const price = cheapestPrices.get(category);
    return price === undefined ? [] : [{ category, price }];
  });

  if (rows.length === 0) {
    console.warn("[RateList] No valid category prices were found.");
    return null;
  }

  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "homeV2" });
  const formatPrice = (price: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(price);

  return (
    <section className="border-t border-border py-16 sm:py-[88px]">
      <Container className="max-w-[1200px] px-5 sm:px-10 lg:px-10">
        <h2 className="mb-8 max-w-[20ch] text-[28px] font-semibold leading-[1.08] tracking-tight text-foreground sm:mb-10 sm:text-[44px]">
          {t("rates.title")}
        </h2>

        <div>
          {rows.map(({ category, price }, index) => {
            const name = t(`rates.categories.${category}.name`);
            const description = t(`rates.categories.${category}.text`);

            return (
              <div
                key={category}
                className={`grid grid-cols-2 items-center gap-x-4 gap-y-4 border-t border-border py-6 md:grid-cols-[200px_minmax(0,1fr)_auto_auto] md:gap-x-8 md:py-7 ${
                  index === rows.length - 1 ? "border-b" : ""
                }`}
              >
                <div className="col-span-2 md:col-span-1">
                  <CarSketch
                    category={category}
                    className="h-20 w-full text-foreground"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                    {name}
                  </h3>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    {description}
                  </p>
                </div>
                <div className="text-end text-xl font-medium tracking-tight text-foreground sm:text-[28px]">
                  {t("rates.from", { price: formatPrice(price) })}
                  <span className="block text-sm font-normal tracking-normal text-muted-foreground">
                    {t("rates.perDay")}
                  </span>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <Link
                    href={getLocalePathname(
                      locale,
                      `/cars?category=${category}`,
                    )}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-[6px] border-[1.5px] border-foreground px-[26px] text-base font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none"
                  >
                    {t("rates.request")}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <p className="border-t border-border pt-5 text-muted-foreground">
          {t("rates.more")}{" "}
          <Link
            href={getLocalePathname(locale, "/cars")}
            className="inline-flex min-h-[44px] items-center font-medium text-foreground hover:text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {t("rates.moreLink")}
          </Link>
        </p>
      </Container>
    </section>
  );
}

function CarSilhouette({
  category,
  label,
}: {
  category: CarCategory;
  label: string;
}) {
  const Silhouette = SILHOUETTES[category];

  return (
    <svg
      viewBox="0 0 320 122"
      className="w-full max-w-[200px] text-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <Silhouette />
      <path
        d={`M0 ${category === "SUV" || category === "FAMILY" ? 118 : 116}H320`}
        stroke="var(--accent)"
        strokeDasharray="14 12"
      />
    </svg>
  );
}

const SILHOUETTES: Record<CarCategory, ComponentType> = {
  ECONOMY: EconomySilhouette,
  COMPACT: CompactSilhouette,
  SEDAN: SedanSilhouette,
  SUV: SuvSilhouette,
  FAMILY: FamilySilhouette,
  LUXURY: SedanSilhouette,
};

function EconomySilhouette() {
  return (
    <>
      <path d="M24 88V72Q24 62 36 60L74 54L104 30Q108 26 114 26H196Q204 26 210 32L232 54L284 60Q298 62 298 76V88" />
      <path d="M24 88H56M108 88H212M264 88H298" />
      <circle cx="82" cy="90" r="19" />
      <circle cx="82" cy="90" r="6" />
      <circle cx="238" cy="90" r="19" />
      <circle cx="238" cy="90" r="6" />
      <path d="M110 34L92 54H150V34Z" />
      <path d="M158 34V54H220L200 34Z" />
    </>
  );
}

function CompactSilhouette() {
  return (
    <>
      <path d="M16 88V74Q16 64 28 62L80 56L112 34Q116 30 122 30H178Q188 30 194 36L214 54L252 58L292 64Q304 66 304 78V88" />
      <path d="M16 88H54M106 88H218M270 88H304" />
      <circle cx="80" cy="90" r="19" />
      <circle cx="80" cy="90" r="6" />
      <circle cx="244" cy="90" r="19" />
      <circle cx="244" cy="90" r="6" />
      <path d="M118 38L98 56H150V38Z" />
      <path d="M158 38V56H206L188 38Z" />
    </>
  );
}

function SedanSilhouette() {
  return (
    <>
      <path d="M14 88V76Q14 66 26 64L70 58L110 36Q116 32 124 32H176Q186 32 192 38L212 56H262L294 62Q306 64 306 78V88" />
      <path d="M14 88H52M108 88H220M276 88H306" />
      <circle cx="80" cy="90" r="19" />
      <circle cx="80" cy="90" r="6" />
      <circle cx="248" cy="90" r="19" />
      <circle cx="248" cy="90" r="6" />
      <path d="M118 40L98 58H148V40Z" />
      <path d="M156 40V58H204L186 40Z" />
    </>
  );
}

function SuvSilhouette() {
  return (
    <>
      <path d="M18 90V68Q18 58 30 56L66 52L90 24Q94 20 100 20H214Q222 20 228 26L248 52L286 58Q302 60 302 74V90" />
      <path d="M18 90H54M110 90H212M268 90H302" />
      <circle cx="82" cy="92" r="21" />
      <circle cx="82" cy="92" r="7" />
      <circle cx="240" cy="92" r="21" />
      <circle cx="240" cy="92" r="7" />
      <path d="M98 28L80 52H150V28Z" />
      <path d="M158 28V52H232L214 28Z" />
    </>
  );
}

function FamilySilhouette() {
  return (
    <>
      <path d="M14 90V62Q14 52 26 50L58 46L84 22Q88 18 94 18H240Q252 18 258 28L278 52L296 58Q308 60 308 74V90" />
      <path d="M14 90H50M106 90H218M274 90H308" />
      <circle cx="78" cy="92" r="21" />
      <circle cx="78" cy="92" r="7" />
      <circle cx="246" cy="92" r="21" />
      <circle cx="246" cy="92" r="7" />
      <path d="M90 26L76 48H128V26Z" />
      <path d="M136 26V48H186V26Z" />
      <path d="M194 26V48H252L238 26Z" />
    </>
  );
}
