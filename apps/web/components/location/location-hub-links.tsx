import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { getLocalePathname } from "@/lib/seo/alternates";

const LOCATIONS = [
  { key: "casablanca", path: "/location-voiture/casablanca" },
  { key: "casablancaAirport", path: "/location-voiture/aeroport-casablanca-mohammed-v" },
  { key: "marrakech", path: "/location-voiture/marrakech" },
  { key: "marrakechAirport", path: "/location-voiture/aeroport-marrakech-menara" },
] as const;

export async function LocationHubLinks({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "locationHub.locationsSection" });

  return (
    <section className="border-y border-border bg-muted/40 py-16 sm:py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{t("heading")}</h2>
          <p className="mt-3 text-muted-foreground">{t("intro")}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LOCATIONS.map((location) => (
            <Link
              key={location.key}
              href={getLocalePathname(locale, location.path)}
              className="group rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary"
            >
              <h3 className="font-semibold text-foreground group-hover:text-primary">
                {t(`items.${location.key}.name`)}
              </h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{t(`items.${location.key}.description`)}</p>
              <span className="mt-3 inline-block text-sm font-medium text-primary">
                {t(`items.${location.key}.link`)} →
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
