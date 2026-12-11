"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CarFront } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { DELIVERY_CITIES, DeliveryCitySlug } from "@/lib/locations";
import { WORLD_DOTS, WORLD_DOT_SPACING } from "./world-dots";

interface RouteSelectorProps {
  selectedCity: DeliveryCitySlug | null;
  onSelectCity: (city: DeliveryCitySlug) => void;
  onArrival?: () => void;
  variant?: "map" | "horizontal";
}

/* ---------- Map geometry (lon/lat -> SVG space) ----------
 * IMPORTANT: these 6 numbers must match the ones used to generate
 * world-dots.ts. Don't change them without regenerating that file. */

const LON0 = -17.3;
const LON1 = -0.9;
const LAT0 = 36.05;
const LAT1 = 20.9;
const SX = 32;
const SY = 39;
const W = (LON1 - LON0) * SX;
const H = (LAT0 - LAT1) * SY;

type LonLat = [number, number];
type XY = [number, number];

const project = ([lon, lat]: LonLat): XY => [
  (lon - LON0) * SX,
  (LAT0 - lat) * SY,
];
/** Visible window (zoom). Smaller VW = bigger map. The world and the south
 *  keep drawing outside it (overflow-visible), the window just frames the
 *  north where the cities are. */
const VX = 100;
const VY = 0;
const VW = 375;
const VH = VW * (H / W); // same card shape as before
const VIEWBOX = `${VX} ${VY} ${VW} ${VH}`;

const pct = ([x, y]: XY) => ({
  left: `${((x - VX) / VW) * 100}%`,
  top: `${((y - VY) / VH) * 100}%`,
});

/** Detailed north: Atlantic coast (south -> north), Mediterranean coast,
 *  then the eastern border heading south. Traced from your regions GeoJSON. */
const NORTH: LonLat[] = [
  [-10.01, 29.62], [-9.92, 29.79], [-9.73, 30.0], [-9.63, 30.26], [-9.6, 30.38],
  [-9.65, 30.42], [-9.71, 30.54], [-9.79, 30.61], [-9.83, 30.84],
  [-9.83, 31.1], [-9.78, 31.48], [-9.68, 31.63], [-9.36, 32.02],
  [-9.25, 32.2], [-9.28, 32.34], [-9.24, 32.43], [-9.29, 32.55], [-9.1, 32.68],
  [-8.99, 32.78], [-8.92, 32.83], [-8.76, 32.97], [-8.65, 33.1], [-8.55, 33.22],
  [-8.4, 33.28], [-8.19, 33.4], [-7.96, 33.48], [-7.8, 33.54], [-7.65, 33.61],
  [-7.49, 33.65], [-7.34, 33.73], [-7.14, 33.82], [-7.08, 33.86], [-6.98, 33.91],
  [-6.84, 34.03], [-6.69, 34.22], [-6.66, 34.28], [-6.45, 34.58], [-6.34, 34.79],
  [-6.24, 35.03], [-6.11, 35.32], [-6.01, 35.5], [-5.93, 35.79],
  [-5.75, 35.82], [-5.53, 35.87], [-5.41, 35.93], [-5.29, 35.92], [-5.34, 35.84],
  [-5.26, 35.62], [-5.06, 35.45], [-4.74, 35.24], [-4.51, 35.19], [-4.25, 35.2],
  [-3.94, 35.26], [-3.71, 35.3], [-3.52, 35.22], [-3.24, 35.24], [-3.09, 35.3],
  [-2.95, 35.44], [-2.9, 35.24], [-2.78, 35.11], [-2.56, 35.08], [-2.42, 35.17],
  [-2.21, 35.12], [-2.14, 35.0], [-1.98, 34.95], [-1.86, 34.83], [-1.76, 34.74],
  [-1.85, 34.62], [-1.7, 34.47], [-1.73, 34.26], [-1.64, 34.09],
  [-1.69, 33.84], [-1.6, 33.62], [-1.6, 33.47], [-1.63, 33.23], [-1.45, 33.05],
  [-1.55, 32.96], [-1.37, 32.74], [-1.01, 32.52], [-1.24, 32.36], [-1.13, 32.12],
  [-1.84, 32.05], [-2.43, 32.1], [-2.82, 32.05], [-2.9, 31.89], [-3.11, 31.74],
  [-3.48, 31.62], [-3.73, 31.66], [-3.8, 31.46], [-3.69, 31.34], [-3.75, 31.16],
  [-3.51, 30.96], [-3.55, 30.89], [-3.9, 30.85], [-4.14, 30.66], [-4.38, 30.57],
  [-4.88, 30.4], [-4.95, 30.26], [-5.15, 30.04], [-5.38, 29.86], [-5.72, 29.83],
];

/** South: the full country, Western Sahara included, with no border between
 *  them. Traced from your regions GeoJSON (Souss-Massa, Guelmim, Laayoune,
 *  Dakhla). Starts at the end of NORTH, follows the border, then comes back
 *  up the Atlantic coast. Drawn as straight segments, like the real borders. */
const SOUTH: LonLat[] = [
  [-5.99, 29.74], [-6.22, 29.72], [-6.3, 29.74], [-6.42, 29.72], [-6.46, 29.68],
  [-6.53, 29.59], [-6.61, 29.57], [-6.78, 29.58], [-6.96, 29.61], [-7.09, 29.68],
  [-7.17, 29.63], [-7.19, 29.57], [-7.34, 29.45], [-7.51, 29.41], [-7.69, 29.36],
  [-7.86, 29.23], [-8.06, 29.08], [-8.31, 28.98], [-8.35, 28.93], [-8.4, 28.96],
  [-8.39, 28.84], [-8.59, 28.77], [-8.7, 28.7], [-8.67, 28.6], [-8.67, 28.24],
  [-8.67, 26.79], [-8.67, 26.0], [-12.0, 25.99], [-11.99, 24.35], [-11.99, 23.4],
  [-12.16, 23.43], [-12.27, 23.37], [-12.43, 23.27], [-12.58, 23.28], [-12.77, 23.16],
  [-12.97, 23.04], [-13.17, 22.76], [-13.08, 22.52], [-12.98, 21.34], [-16.93, 21.35],
  [-17.04, 21.0], [-17.05, 20.78], [-17.1, 20.9], [-17.08, 20.97], [-17.05, 21.21],
  [-17.0, 21.51], [-17.0, 21.73], [-16.91, 21.88], [-16.85, 22.09], [-16.78, 22.2],
  [-16.65, 22.3], [-16.54, 22.32], [-16.48, 22.48], [-16.37, 22.6], [-16.32, 22.81],
  [-16.17, 22.97], [-16.24, 23.1], [-16.04, 23.32], [-15.88, 23.62], [-15.75, 23.81],
  [-15.6, 24.06], [-15.47, 24.22], [-15.22, 24.4], [-15.05, 24.6], [-14.93, 24.69],
  [-14.84, 25.07], [-14.81, 25.39], [-14.7, 25.53], [-14.57, 25.84], [-14.47, 26.23],
  [-14.35, 26.29], [-14.08, 26.46], [-13.67, 26.65], [-13.54, 26.8], [-13.4, 27.18],
  [-13.24, 27.56], [-13.02, 27.82], [-12.95, 27.96], [-12.23, 28.04], [-11.9, 28.19],
  [-11.46, 28.36], [-11.1, 28.74], [-10.84, 28.89], [-10.52, 29.07], [-10.25, 29.3],
  [-10.05, 29.55],
];

const smoothNorth = smoothPath(NORTH.map(project));
const southLines = SOUTH.map((p) => {
  const [x, y] = project(p);
  return `L${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(" ");
const OUTLINE_PATH = `${smoothNorth} ${southLines} Z`;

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
    side: "left",
    via: [[-5.55, 35.25], [-5.75, 34.65], [-6.2, 34.3]],
  },
  rabat: {
    city: [-6.84, 34.02],
    side: "right",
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

const ROUTE_ORDER = ["tanger", "rabat", "casablanca", "marrakech"];

const ROUTE_STOPS = ROUTE_ORDER.flatMap((slug) => {
  const stop = STOPS.find((s) => s.city.slug === slug);
  return stop ? [stop] : [];
});

const ROUTE_PATH = smoothPath(
  ROUTE_STOPS.flatMap((s) => [s.xy, ...(s.geo.via ?? []).map(project)]),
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

function horizontalCityPosition(index: number, isRtl: boolean): XY {
  const column = index < 3 ? index : 5 - index;
  const x = ((column + 0.5) / 3) * 100;
  return [isRtl ? 100 - x : x, index < 3 ? 20 : 100];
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
  variant = "map",
}: RouteSelectorProps) {
  const t = useTranslations("hero");
  const locale = useLocale();
  // Text sits on the opposite side of the map: left in LTR, right in RTL
  const isRtl = ["ar", "he", "fa", "ur"].includes(locale);

  const pathRef = useRef<SVGPathElement>(null);
  const [lens, setLens] = useState<number[] | null>(null);
  const [dist, setDist] = useState(0);
  const distRef = useRef(0);
  const initialised = useRef(false);
  const [routeAnimationStarted, setRouteAnimationStarted] = useState(false);
  const routeMaskId = useId();
  const fadeId = useId();

  const targetIdx =
    variant === "horizontal"
      ? DELIVERY_CITIES.findIndex((city) => city.slug === selectedCity)
      : STOPS.findIndex((s) => s.city.slug === selectedCity);

  // Measure where each city sits along the curved path
  useEffect(() => {
    if (variant !== "map" && variant !== "horizontal") return;
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const N = 800;
    const samples = Array.from({ length: N + 1 }, (_, i) => {
      const l = (total * i) / N;
      const p = path.getPointAtLength(l);
      return { l, x: p.x, y: p.y };
    });
    const stops =
      variant === "horizontal"
        ? DELIVERY_CITIES.map((_, index) =>
            horizontalCityPosition(index, isRtl),
          )
        : STOPS.map((stop) => stop.xy);
    setLens(
      stops.map((stop) => {
        let best = samples[0];
        let bd = Infinity;
        for (const sm of samples) {
          const d = (sm.x - stop[0]) ** 2 + (sm.y - stop[1]) ** 2;
          if (d < bd) {
            bd = d;
            best = sm;
          }
        }
        return best.l;
      }),
    );
  }, [isRtl, variant]);

  // Animate the car along the path
  useEffect(() => {
    if (
      (variant !== "map" && variant !== "horizontal") ||
      !lens ||
      targetIdx < 0
    ) {
      return;
    }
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
  }, [lens, targetIdx, onArrival, variant]);

  let carPos: XY | null = null;
  if (targetIdx >= 0) {
    const path = pathRef.current;
    if (lens && path) {
      const p = path.getPointAtLength(dist);
      carPos = [p.x, p.y];
    } else if (variant === "horizontal") {
      carPos = horizontalCityPosition(targetIdx, isRtl);
    } else {
      carPos = STOPS[targetIdx].xy;
    }
  }

  useEffect(() => {
    if (variant !== "map") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRouteAnimationStarted(true);
      return;
    }
    const raf = requestAnimationFrame(() => setRouteAnimationStarted(true));
    return () => cancelAnimationFrame(raf);
  }, [variant]);

  if (variant === "horizontal") {
    const routePath = isRtl
      ? "M83.333 20 H16.667 C11 20 9 23 9 30 V90 C9 97 11 100 16.667 100 H83.333"
      : "M16.667 20 H83.333 C89 20 91 23 91 30 V90 C91 97 89 100 83.333 100 H16.667";

    return (
      <fieldset className="min-w-0" dir={isRtl ? "rtl" : "ltr"}>
        <div className="relative">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full text-primary"
            viewBox="0 0 100 160"
            preserveAspectRatio="none"
          >
            <path
              ref={pathRef}
              d={routePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="8 8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="relative grid grid-cols-3">
            {DELIVERY_CITIES.map((city, index) => (
              <button
                key={city.slug}
                type="button"
                aria-pressed={selectedCity === city.slug}
                onClick={() => onSelectCity(city.slug)}
                style={{
                  gridColumn: index < 3 ? index + 1 : 6 - index,
                  gridRow: index < 3 ? 1 : 2,
                }}
                className="relative z-10 flex min-h-20 min-w-0 flex-col items-center gap-1 rounded-md px-1 pb-1 pt-0 text-center text-sm text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-pressed:font-semibold"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-10 items-center justify-center rounded-full border-2 ${
                    selectedCity === city.slug
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background"
                  }`}
                />
                <span className="max-w-full truncate">{t(city.nameKey)}</span>
              </button>
            ))}
          </div>
          {carPos && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute z-20 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-primary bg-primary text-primary-foreground shadow-lg"
              style={{
                left: `${carPos[0]}%`,
                top: `${(carPos[1] / 160) * 100}%`,
              }}
            >
              <CarFront aria-hidden="true" size={18} />
            </span>
          )}
        </div>
      </fieldset>
    );
  }

  return (
    <aside className="flex h-full flex-col bg-transparent p-3 text-foreground sm:p-8">
      <fieldset className="flex min-w-0 flex-1 flex-col">
        <legend className="mb-4 text-sm font-bold sm:text-lg font-title">
          {t("routeTitle")}
        </legend>

        {/* dir=ltr: the map is geographic, it must not mirror in RTL locales */}
        <div
          dir="ltr"
          className="relative my-auto w-full"
          style={{ aspectRatio: `${VW} / ${VH}` }}
        >
          {/* Dotted world + Morocco outline. Overflows the box on purpose, so the
              world fills the hero behind the title and form, fading out with
              distance from Morocco. */}
          <svg
            aria-hidden="true"
            viewBox={VIEWBOX}
            className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible text-foreground"
          >
            <defs>
              {/* Full strength on the Morocco side, dimmer (not gone) behind the text */}
              <linearGradient
                id={`${fadeId}-g`}
                gradientUnits="userSpaceOnUse"
                x1={isRtl ? W + 500 : -500}
                x2={isRtl ? W * 0.6 : W * 0.4}
                y1={0}
                y2={0}
              >
                <stop offset="0" stopColor="white" stopOpacity="0.3" />
                <stop offset="1" stopColor="white" stopOpacity="1" />
              </linearGradient>
              <mask
                id={fadeId}
                maskUnits="userSpaceOnUse"
                x={-4000}
                y={-4000}
                width={W + 8000}
                height={H + 8000}
              >
                <rect
                  x={-4000}
                  y={-4000}
                  width={W + 8000}
                  height={H + 8000}
                  fill={`url(#${fadeId}-g)`}
                />
              </mask>
            </defs>
            <path
              d={WORLD_DOTS}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.6}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray={`0 ${WORLD_DOT_SPACING}`}
              className="opacity-50 lg:opacity-100"
              mask={`url(#${fadeId})`}
            />
            <path
              d={OUTLINE_PATH}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.8}
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Dashed route */}
          <svg
            aria-hidden="true"
            viewBox={VIEWBOX}
            className="absolute inset-0 size-full overflow-visible"
          >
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
              strokeOpacity={0.9}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 8"
              mask={`url(#${routeMaskId})`}
            />
          </svg>

          {/* Car marker: follows the curve */}
          {carPos && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg sm:size-9"
              style={pct(carPos)}
            >
              <CarFront size={15} strokeWidth={2.2} />
            </div>
          )}

          {/* City points: accessible radios with labels */}
          {STOPS.map(({ city, geo, xy }) => (
            <label
              key={city.slug}
              className="group absolute z-10 size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer sm:size-9"
              style={pct(xy)}
            >
              <input
                type="radio"
                name="delivery-city"
                value={city.slug}
                checked={selectedCity === city.slug}
                onChange={() => onSelectCity(city.slug)}
                aria-label={t(city.nameKey)}
                className="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded-full opacity-0"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground bg-background transition-colors group-hover:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background"
              />
              <span
                className={`pointer-events-none absolute top-1/3 -translate-y-1/2 whitespace-nowrap leading-tight ${
                  geo.side === "right"
                    ? "left-full ml-2.5 text-left"
                    : "right-full mr-2.5 text-right"
                }`}
              >
                <span className="block text-sm font-medium peer-checked:font-semibold sm:text-base">
                  {t(city.nameKey)}
                </span>
                {city.airportKey && (
                  <span className="block text-[10px] text-muted-foreground sm:text-xs">
                    {t(city.airportKey)}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
