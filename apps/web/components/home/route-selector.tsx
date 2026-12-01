"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CarFront, Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import { DELIVERY_CITIES, DeliveryCitySlug } from "@/lib/locations";

interface RouteSelectorProps {
  selectedCity: DeliveryCitySlug;
  onSelectCity: (city: DeliveryCitySlug) => void;
  onArrival?: () => void;
}

/* ---------- Map geometry (lon/lat -> SVG space) ---------- */

const LON0 = -10.3;
const LON1 = -1.0;
const LAT0 = 36.05;
const LAT1 = 29.6;
const SX = 68;
const SY = 84;
const W = (LON1 - LON0) * SX;
const H = (LAT0 - LAT1) * SY;

type LonLat = [number, number];
type XY = [number, number];

const project = ([lon, lat]: LonLat): XY => [
  (lon - LON0) * SX,
  (LAT0 - lat) * SY,
];
const pct = ([x, y]: XY) => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
});

/** Outline traced from your GeoJSON: Atlantic coast (south -> north),
 *  Mediterranean coast, then the eastern border back down. */
const OUTLINE: LonLat[] = [
  // Atlantic coast (from Souss-Massa up)
  [-10.01, 29.62], [-9.92, 29.79], [-9.73, 30.0], [-9.63, 30.26], [-9.6, 30.38],
  [-9.65, 30.42], [-9.71, 30.54], [-9.79, 30.61], [-9.83, 30.84],
  [-9.83, 31.1], [-9.78, 31.48], [-9.68, 31.63], [-9.36, 32.02],
  [-9.25, 32.2], [-9.28, 32.34], [-9.24, 32.43], [-9.29, 32.55], [-9.1, 32.68],
  [-8.99, 32.78], [-8.92, 32.83], [-8.76, 32.97], [-8.65, 33.1], [-8.55, 33.22],
  [-8.4, 33.28], [-8.19, 33.4], [-7.96, 33.48], [-7.8, 33.54], [-7.65, 33.61],
  [-7.49, 33.65], [-7.34, 33.73], [-7.14, 33.82], [-7.08, 33.86], [-6.98, 33.91],
  [-6.84, 34.03], [-6.69, 34.22], [-6.66, 34.28], [-6.45, 34.58], [-6.34, 34.79],
  [-6.24, 35.03], [-6.11, 35.32], [-6.01, 35.5], [-5.93, 35.79],
  // Strait of Gibraltar and Mediterranean coast
  [-5.75, 35.82], [-5.53, 35.87], [-5.41, 35.93], [-5.29, 35.92], [-5.34, 35.84],
  [-5.26, 35.62], [-5.06, 35.45], [-4.74, 35.24], [-4.51, 35.19], [-4.25, 35.2],
  [-3.94, 35.26], [-3.71, 35.3], [-3.52, 35.22], [-3.24, 35.24], [-3.09, 35.3],
  [-2.95, 35.44], [-2.9, 35.24], [-2.78, 35.11], [-2.56, 35.08], [-2.42, 35.17],
  [-2.21, 35.12], [-2.14, 35.0], [-1.98, 34.95], [-1.86, 34.83], [-1.76, 34.74],
  [-1.85, 34.62], [-1.7, 34.47], [-1.73, 34.26], [-1.64, 34.09],
  // Eastern border (Algeria), heading south
  [-1.69, 33.84], [-1.6, 33.62], [-1.6, 33.47], [-1.63, 33.23], [-1.45, 33.05],
  [-1.55, 32.96], [-1.37, 32.74], [-1.01, 32.52], [-1.24, 32.36], [-1.13, 32.12],
  [-1.84, 32.05], [-2.43, 32.1], [-2.82, 32.05], [-2.9, 31.89], [-3.11, 31.74],
  [-3.48, 31.62], [-3.73, 31.66], [-3.8, 31.46], [-3.69, 31.34], [-3.75, 31.16],
  [-3.51, 30.96], [-3.55, 30.89], [-3.9, 30.85], [-4.14, 30.66], [-4.38, 30.57],
  [-4.88, 30.4], [-4.95, 30.26], [-5.15, 30.04], [-5.38, 29.86], [-5.72, 29.83],
  [-6.1, 29.71],
];
const OUTLINE_PATH = smoothPath(OUTLINE.map(project));

interface CityGeo {
  city: LonLat;
  airport?: LonLat;
  side: "left" | "right";
  /** Bend points between this city and the next one */
  via?: LonLat[];
}

const GEO: Record<string, CityGeo> = {
  tanger: {
    city: [-5.8, 35.77],
    side: "right",
    // runs through the Rif mountains, well inland
    via: [[-5.55, 35.25], [-5.75, 34.65], [-6.2, 34.3]],
  },
  rabat: {
    city: [-6.84, 34.02],
    side: "right",
    // inland of the Rabat to Casablanca coast
    via: [[-6.95, 33.7]],
  },
  casablanca: {
    city: [-7.59, 33.57],
    side: "left",
    via: [[-7.75, 32.9], [-7.7, 32.3]],
  },
  marrakech: { city: [-8.01, 31.63], airport: [-8.04, 31.61], side: "right" },
};

const STOPS = DELIVERY_CITIES.flatMap((city) => {
  const geo = GEO[city.slug];
  return geo ? [{ city, geo, xy: project(geo.city) }] : [];
});

const ROUTE_ORDER = [
  "tanger",
  "rabat",
  "casablanca",
  "marrakech",
];

const ROUTE_STOPS = ROUTE_ORDER.flatMap((slug) => {
  const stop = STOPS.find((s) => s.city.slug === slug);
  return stop ? [stop] : [];
});

const ROUTE_PATH = smoothPath(
  ROUTE_STOPS.flatMap((s) => [
    s.xy,
    ...(s.geo.via ?? []).map(project),
  ]),
);

function smoothPath(pts: XY[]): string {
  if (pts.length === 0) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: XY = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: XY = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}


const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const SPEED = 0.45; // SVG units per ms
const MIN_MS = 600;
const MAX_MS = 2000;

export function RouteSelector({
  selectedCity,
  onSelectCity,
  onArrival,
}: RouteSelectorProps) {
  const t = useTranslations("hero");

  const pathRef = useRef<SVGPathElement>(null);
  const [lens, setLens] = useState<number[] | null>(null);
  const [dist, setDist] = useState(0);
  const distRef = useRef(0);
  const initialised = useRef(false);
  const [routeAnimationStarted, setRouteAnimationStarted] = useState(false); 
  const routeMaskId = useId();

  const targetIdx = STOPS.findIndex((s) => s.city.slug === selectedCity);

  // Measure where each city sits along the curved path
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const N = 800;
    const samples = Array.from({ length: N + 1 }, (_, i) => {
      const l = (total * i) / N;
      const p = path.getPointAtLength(l);
      return { l, x: p.x, y: p.y };
    });
    setLens(
      STOPS.map((s) => {
        let best = samples[0];
        let bd = Infinity;
        for (const sm of samples) {
          const d = (sm.x - s.xy[0]) ** 2 + (sm.y - s.xy[1]) ** 2;
          if (d < bd) {
            bd = d;
            best = sm;
          }
        }
        return best.l;
      }),
    );
  }, []);

  // Animate the car along the path
  useEffect(() => {
    if (!lens || targetIdx < 0) return;
    const target = lens[targetIdx];

    if (!initialised.current) {
      initialised.current = true;
      distRef.current = target;
      setDist(target);
      return;
    }

    const from = distRef.current;
    if (from === target) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      distRef.current = target;
      setDist(target);
      return;
    }

    const duration = Math.min(
      MAX_MS,
      Math.max(MIN_MS, Math.abs(target - from) / SPEED),
    );
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const d = from + (target - from) * easeInOut(p);
      distRef.current = d;
      setDist(d);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        onArrival?.();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [lens, targetIdx, onArrival]);

  let carPos: XY | null = null;
  if (targetIdx >= 0) {
    const path = pathRef.current;
    if (lens && path) {
      const p = path.getPointAtLength(dist);
      carPos = [p.x, p.y];
    } else {
      carPos = STOPS[targetIdx].xy;
    }
  }

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRouteAnimationStarted(true);
      return;
    }

    const raf = requestAnimationFrame(() => {
      setRouteAnimationStarted(true);
    });

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <aside className="flex h-full flex-col rounded-2xl bg-secondary p-3 text-secondary-foreground sm:p-8">
      <fieldset className="flex min-w-0 flex-1 flex-col">
        <legend className="sm:text-lg text-sm font-semibold mb-3">{t("routeTitle")}</legend>

        {/* dir=ltr: the map is geographic, it must not mirror in RTL locales */}
        <div
          dir="ltr"
          className="relative my-auto w-full"
          style={{ aspectRatio: `${W} / ${H}` }}
        >
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${W} ${H}`}
            className="absolute inset-0 size-full"
            style={{
              maskImage: "linear-gradient(to bottom, #000 60%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, #000 60%, transparent 100%)",
            }}
          >
            <path
              d={OUTLINE_PATH}
              fill="none"
              className="text-panel-muted"
              stroke="currentColor"
              strokeOpacity={0.5}
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <defs>
              <mask
                id={routeMaskId}
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={W}
                height={H}
              >
                <path
                  d={ROUTE_PATH}
                  fill="none"
                  stroke="white"
                  strokeWidth="6"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={routeAnimationStarted ? 0 : 1}
                  style={{
                    transition: routeAnimationStarted
                      ? "stroke-dashoffset 3.5s ease-in-out"
                      : "none",
                  }}
                />
              </mask>
            </defs>

            <path
              ref={pathRef}
              d={ROUTE_PATH}
              fill="none"
              className="text-primary"
              stroke="currentColor"
              strokeOpacity={0.85}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="9 9"
              mask={`url(#${routeMaskId})`}
            />
          </svg>

          {/* Car marker: follows the curve */}
          {carPos && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20 flex sm:size-9 size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
              style={pct(carPos)}
            >
              <CarFront size={15} strokeWidth={2.2} />
            </div>
          )}

          {/* City points: accessible radios with labels */}
          {STOPS.map(({ city, geo, xy }) => (
            <label
              key={city.slug}
              className="group absolute z-10 size-5 sm:size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
              style={pct(xy)}
            >
              <input
                type="radio"
                name="delivery-city"
                value={city.slug}
                checked={selectedCity === city.slug}
                onChange={() => onSelectCity(city.slug)}
                aria-label={t(city.nameKey)}
                className="peer absolute inset-0 cursor-pointer appearance-none rounded-full size-5 opacity-0"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-secondary-foreground bg-secondary transition-colors group-hover:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-secondary"
              />
              <span
                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap leading-tight ${
                  geo.side === "right"
                    ? "left-full ml-2.5 text-left"
                    : "right-full mr-2.5 text-right"
                }`}
              >
                <span className="block sm:text-base text-sm font-medium peer-checked:font-semibold">
                  {t(city.nameKey)}
                </span>
                {city.airportKey && (
                  <span className="block sm:text-xs text-[10px] text-panel-muted">
                    {t(city.airportKey)}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-4 text-xs lg:text-sm leading-6 text-panel-muted">
        {t("deliveryNote")}
      </p>
    </aside>
  );
}
