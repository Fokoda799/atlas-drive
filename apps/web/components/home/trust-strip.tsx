
import { Container } from "@/components/ui/container";

const BRANDS = [
  { name: "Dacia", slug: "dacia" },
  { name: "Renault", slug: "renault" },
  { name: "Peugeot", slug: "peugeot" },
  { name: "Hyundai", slug: "hyundai" },
  { name: "Opel", slug: "opel" },
  { name: "Volkswagen", slug: "volkswagen" },
];

export function TrustStrip() {
  return (
    <section className="overflow-hidden border-y border-white/10 bg-secondary py-8 text-white sm:py-10">
      <Container>
        <div className="mb-8 flex flex-col items-center sm:mb-12">
          <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
            Our Fleet Brands
          </h2>
        </div>

        {/* Mobile: infinite marquee */}
        <div className="overflow-hidden sm:hidden">
          <div className="brand-marquee flex w-max">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className="flex shrink-0 items-center gap-10 pr-10"
              >
                {BRANDS.map((brand) => (
                  <BrandLogo key={brand.slug} {...brand} />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Desktop: static grid */}
        <div className="hidden grid-cols-6 items-center gap-8 sm:grid">
          {BRANDS.map((brand) => (
            <BrandLogo key={brand.slug} {...brand} />
          ))}
        </div>
      </Container>
    </section>
  );
}

interface BrandLogoProps {
  name: string;
  slug: string;
}

function BrandLogo({ name, slug }: BrandLogoProps) {
  return (
    <div className="group flex w-24 shrink-0 flex-col items-center justify-center gap-2 sm:w-auto sm:gap-3">
      <div className="flex h-10 w-full items-center justify-center sm:h-14">
        <img
          src={`https://cdn.jsdelivr.net/gh/vehiclespecs/brand-logos@v1.0.0/${slug}-logo.svg`}
          alt={`${name} logo`}
          title={name}
          loading="lazy"
          className="
            h-7 max-w-20 object-contain
            brightness-0 invert opacity-75
            transition-all duration-300
            group-hover:scale-110 group-hover:opacity-100
            sm:h-11 sm:max-w-24
          "
        />
      </div>

      <span className="whitespace-nowrap text-xs font-medium text-white/75 transition-colors group-hover:text-white sm:text-sm">
        {name}
      </span>
    </div>
  );
}
