import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { getLocalePathname } from "@/lib/seo/alternates";

const LOCATIONS = [
  { key: "casablanca", path: "/location-voiture/casablanca" },
  { key: "casablancaAirport", path: "/location-voiture/aeroport-casablanca-mohammed-v" },
  { key: "marrakech", path: "/location-voiture/marrakech" },
  { key: "marrakechAirport", path: "/location-voiture/aeroport-marrakech-menara" },
  { key: "economy", path: "/location-voiture/economique" },
] as const;

export async function MoroccoLocations({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "moroccoLocations" });

  return (
    <section className="border-y border-border bg-muted/40 py-16 sm:py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">{t("label")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("heading")}</h2>
          <p className="mt-3 text-muted-foreground">{t("intro")}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
