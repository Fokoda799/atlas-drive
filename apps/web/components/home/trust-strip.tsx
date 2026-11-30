
import { Container } from "@/components/ui/container";
import { CarFront } from "lucide-react";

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
    <section className="border-y border-white/10 bg-secondary py-8 text-white sm:py-10">
      <div>
        {/* Section heading */}
        <div className="mb-8 flex flex-col items-center sm:mb-16">
          <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
            Our Fleet Brands
          </h2>
        </div>

        {/* Brand logos */}
        <div className="grid grid-cols-3 gap-x-4 gap-y-10 sm:grid-cols-6 sm:gap-x-8">
          {BRANDS.map((brand) => (
            <BrandLogo
              key={brand.slug}
              name={brand.name}
              slug={brand.slug}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface BrandLogoProps {
  name: string;
  slug: string;
}

function BrandLogo({ name, slug }: BrandLogoProps) {
  return (
    <div className="group flex flex-col items-center justify-center gap-3">
      <div className="flex h-12 w-full items-center justify-center sm:h-14">
        <img
          src={`https://cdn.jsdelivr.net/gh/vehiclespecs/brand-logos@v1.0.0/${slug}-logo.svg`}
          alt={`${name} logo`}
          title={name}
          loading="lazy"
          className="
            h-9 max-w-24 object-contain
            brightness-0 invert
            opacity-75
            transition-all duration-300
            group-hover:scale-110
            group-hover:opacity-100
            sm:h-11
          "
        />
      </div>

      <span className="text-sm font-medium text-white/75 transition-colors group-hover:text-white">
        {name}
      </span>
    </div>
  );
}
