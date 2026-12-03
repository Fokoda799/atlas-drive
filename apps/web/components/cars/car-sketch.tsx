import Image from "next/image";

export type CarShape = "economy" | "compact" | "suv";

/** Map your category slugs to a car. Adjust the keys to match your data. */
const CATEGORY_SHAPE: Record<string, CarShape> = {
  economique: "economy",
  economy: "economy",
  compacte: "compact",
  compact: "compact",
  suv: "suv",
};

const CAR_IMAGES: Record<CarShape, { light: string; dark: string; alt: string }> = {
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
  /** Category slug, e.g. "suv". Unknown values fall back to economy. */
  category?: string;
  className?: string;
}

export function CarSketch({ category, className }: CarSketchProps) {
  const shape = CATEGORY_SHAPE[category?.toLowerCase() ?? ""] ?? "economy";
  const { light, dark, alt } = CAR_IMAGES[shape];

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
