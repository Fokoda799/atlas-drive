import Image from "next/image";
import type { CarCategory } from "@/lib/types";

export type CarShape = "economy" | "compact" | "sedan" | "suv" | "family" | "luxury";

const CATEGORY_SHAPE: Record<CarCategory, CarShape> = {
  ECONOMY: "economy",
  COMPACT: "compact",
  SEDAN: "sedan",
  SUV: "suv",
  FAMILY: "family",
  LUXURY: "luxury",
};

const CATEGORY_ALIASES: Partial<Record<string, CarShape>> = {
  economique: "economy",
  economy: "economy",
  compacte: "compact",
  compact: "compact",
  berline: "sedan",
  sedan: "sedan",
  familiale: "family",
  family: "family",
  luxe: "luxury",
  luxury: "luxury",
};

function isCarCategory(category: string): category is CarCategory {
  return Object.hasOwn(CATEGORY_SHAPE, category);
}

const CAR_IMAGES: Record<"economy" | "compact" | "suv", { light: string; dark: string; alt: string }> = {
  economy: {
    light: "/svg/cars/car_scheme/economy-light.svg",
    dark: "/svg/cars/car_scheme/economy-dark.svg",
    alt: "Dacia Logan",
  },
  compact: {
    light: "/svg/cars/car_scheme/compact-light.svg",
    dark: "/svg/cars/car_scheme/compact-dark.svg",
    alt: "Volkswagen Golf 8.5",
  },
  suv: {
    light: "/svg/cars/car_scheme/suv-light.svg",
    dark: "/svg/cars/car_scheme/suv-dark.svg",
    alt: "Hyundai Tucson",
  },
};

interface CarSketchProps {
  category?: string;
  className?: string;
  variant?: "image" | "silhouette";
}

export function CarSketch({ category, className, variant = "image" }: CarSketchProps) {
  const shape = (
    category && isCarCategory(category)
      ? CATEGORY_SHAPE[category]
      : undefined
  ) ?? CATEGORY_ALIASES[category?.toLowerCase() ?? ""] ?? "economy";

  if (variant === "silhouette") {
    return (
      <div className={className}>
        <svg
          viewBox="0 0 320 122"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="block h-auto w-full"
        >
          {shape === "economy" && (
            <>
              <path d="M24 88V72Q24 62 36 60L74 54L104 30Q108 26 114 26H196Q204 26 210 32L232 54L284 60Q298 62 298 76V88" />
              <path d="M24 88H56M108 88H212M264 88H298" />
              <circle cx="82" cy="90" r="19" /><circle cx="82" cy="90" r="6" />
              <circle cx="238" cy="90" r="19" /><circle cx="238" cy="90" r="6" />
              <path d="M110 34L92 54H150V34Z" /><path d="M158 34V54H220L200 34Z" />
            </>
          )}
          {shape === "compact" && (
            <>
              <path d="M16 88V74Q16 64 28 62L80 56L112 34Q116 30 122 30H178Q188 30 194 36L214 54L252 58L292 64Q304 66 304 78V88" />
              <path d="M16 88H54M106 88H218M270 88H304" />
              <circle cx="80" cy="90" r="19" /><circle cx="80" cy="90" r="6" />
              <circle cx="244" cy="90" r="19" /><circle cx="244" cy="90" r="6" />
              <path d="M118 38L98 56H150V38Z" /><path d="M158 38V56H206L188 38Z" />
            </>
          )}
          {shape === "sedan" && (
            <>
              <path d="M14 88V76Q14 66 26 64L70 58L110 36Q116 32 124 32H176Q186 32 192 38L212 56H262L294 62Q306 64 306 78V88" />
              <path d="M14 88H52M108 88H220M276 88H306" />
              <circle cx="80" cy="90" r="19" /><circle cx="80" cy="90" r="6" />
              <circle cx="248" cy="90" r="19" /><circle cx="248" cy="90" r="6" />
              <path d="M118 40L98 58H148V40Z" /><path d="M156 40V58H204L186 40Z" />
            </>
          )}
          {shape === "suv" && (
            <>
              <path d="M18 90V68Q18 58 30 56L66 52L90 24Q94 20 100 20H214Q222 20 228 26L248 52L286 58Q302 60 302 74V90" />
              <path d="M18 90H54M110 90H212M268 90H302" />
              <circle cx="82" cy="92" r="21" /><circle cx="82" cy="92" r="7" />
              <circle cx="240" cy="92" r="21" /><circle cx="240" cy="92" r="7" />
              <path d="M98 28L80 52H150V28Z" /><path d="M158 28V52H232L214 28Z" />
            </>
          )}
          {shape === "family" && (
            <>
              <path d="M14 90V62Q14 52 26 50L58 46L84 22Q88 18 94 18H240Q252 18 258 28L278 52L296 58Q308 60 308 74V90" />
              <path d="M14 90H50M106 90H218M274 90H308" />
              <circle cx="78" cy="92" r="21" /><circle cx="78" cy="92" r="7" />
              <circle cx="246" cy="92" r="21" /><circle cx="246" cy="92" r="7" />
              <path d="M90 26L76 48H128V26Z" /><path d="M136 26V48H186V26Z" /><path d="M194 26V48H252L238 26Z" />
            </>
          )}
          {shape === "luxury" && (
            <>
              <path d="M12 88V78Q12 68 26 66L84 58L134 34Q142 30 152 30H184Q196 30 204 36L234 58L286 64Q308 68 308 80V88" />
              <path d="M12 88H52M108 88H222M278 88H308" />
              <circle cx="80" cy="90" r="20" /><circle cx="80" cy="90" r="6" />
              <circle cx="248" cy="90" r="20" /><circle cx="248" cy="90" r="6" />
              <path d="M138 38L104 58H156V36Z" /><path d="M164 36V58H226L196 38Z" />
            </>
          )}
        </svg>
      </div>
    );
  }

  const legacyShape = shape === "sedan" || shape === "family" || shape === "luxury" ? "economy" : shape;
  const { light, dark, alt } = CAR_IMAGES[legacyShape];

  return (
    <div className={className}>
      {/* Both images share the same size, so nothing jumps when the theme changes */}
      <Image
        src={light}
        alt={alt}
        width={1000}
        height={80}
        className="car-sketch-dark h-full w-full"
      />
      <Image
        src={dark}
        alt={alt}
        width={1000}
        height={80}
        aria-hidden="true"
        className="car-sketch-light h-full w-full"
      />
      {/* dashed ground line */}
      <div className="mt-1 border-t-2 border-dashed border-primary" />
    </div>
  );
}
