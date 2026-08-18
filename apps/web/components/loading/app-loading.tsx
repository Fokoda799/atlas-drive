import { cn } from "@/lib/utils";

/**
 * A plain, directive-free component — no hooks, no server-only APIs.
 * That's on purpose: it gets imported by AppLoading (a Server Component,
 * via app/loading.tsx) AND by LoadingOverlay ("use client", see
 * loading-overlay.tsx). A component with no directive of its own is free
 * to be rendered from either side, so this stays the single source of
 * truth for "what the driving car looks like" instead of being copy-pasted
 * into both places.
 */

type DrivingCarSize = "sm" | "lg";

const SIZES: Record<DrivingCarSize, { car: string; road: string }> = {
  // Used inside LoadingOverlay, where space is tight.
  sm: { car: "w-28", road: "w-40" },
  // Used on the full-screen app loading state.
  lg: { car: "w-44 sm:w-56", road: "w-64 sm:w-80" },
};

interface DrivingCarAnimationProps {
  size?: DrivingCarSize;
  className?: string;
}

export function DrivingCarAnimation({
  size = "lg",
  className,
}: DrivingCarAnimationProps) {
  const { car, road } = SIZES[size];

  return (
    <div className={cn("flex flex-col items-center", className)}>
      {/*
        Two nested wrappers, on purpose:
        - the outer one only ever flips the car for RTL (`rtl:-scale-x-100`)
        - the inner one only ever runs the up/down "suspension bob"
        A CSS animation's `transform` value replaces the element's whole
        transform for every frame — it doesn't merge with a sibling
        utility's transform. Putting the flip and the bob on the same
        element would make the animation silently cancel the flip. Two
        elements, two separate transforms, no fighting.
      */}
      <div className={cn(car, "rtl:-scale-x-100")}>
        <div className="motion-safe:animate-[car-bob_1.4s_ease-in-out_infinite]">
          <svg
            viewBox="0 0 200 100"
            className="h-auto w-full"
            aria-hidden="true"
            focusable="false"
          >
            {/* chassis */}
            <rect x="20" y="55" width="160" height="18" rx="9" className="fill-primary" />

            {/* cabin */}
            <path
              d="M55,55 L70,25 Q75,20 82,20 H130 Q137,20 141,26 L152,55 Z"
              className="fill-primary"
            />

            {/* rear window */}
            <path d="M75,50 L83,28 H106 V50 Z" className="fill-background" opacity={0.9} />
            {/* front window */}
            <path
              d="M110,50 V28 H130 Q135,28 138,32 L146,50 Z"
              className="fill-background"
              opacity={0.9}
            />

            {/* headlight */}
            <circle cx="177" cy="63" r="3" className="fill-background" opacity={0.9} />

            {/* rear wheel */}
            <g
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              className="motion-safe:animate-spin"
            >
              <circle cx="55" cy="76" r="14" className="fill-foreground" />
              <circle cx="55" cy="76" r="5" className="fill-background" />
              <line x1="55" y1="63" x2="55" y2="89" className="stroke-background" strokeWidth={2} />
            </g>

            {/* front wheel */}
            <g
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              className="motion-safe:animate-spin"
            >
              <circle cx="145" cy="76" r="14" className="fill-foreground" />
              <circle cx="145" cy="76" r="5" className="fill-background" />
              <line x1="145" y1="63" x2="145" y2="89" className="stroke-background" strokeWidth={2} />
            </g>
          </svg>
        </div>
      </div>

      <Road className={road} />
    </div>
  );
}

function Road({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("mt-3 h-1.5 overflow-hidden rounded-full bg-muted", className)}
    >
      {/*
        One element does the whole "moving road" illusion: a repeating
        dash pattern as a background-image, animated via
        background-position instead of translating a box. That's what
        lets the RTL flip (`rtl:-scale-x-100`, a `transform`) live on the
        very same element with zero risk of the two fighting each other —
        transform and background-position are independent properties, and
        mirroring the box automatically reverses which way the dashes
        appear to travel. No second "reverse" keyframe needed.
      */}
      <div
        className={cn(
          "h-full rtl:-scale-x-100",
          "motion-safe:animate-[road-scroll_0.9s_linear_infinite]",
          "bg-[repeating-linear-gradient(90deg,var(--muted-foreground)_0_16px,transparent_16px_32px)]"
        )}
      />
    </div>
  );
}

interface AppLoadingProps {
  /** Brand title. Defaults to "Atlas Drive" — pass a translated value if you localize the name itself. */
  title?: string;
  /** Status line under the title. Pass a translated string from the call site (see app/loading.tsx). */
  message?: string;
  className?: string;
}

export function AppLoading({
  title = "Atlas Drive",
  message = "Getting your ride ready…",
  className,
}: AppLoadingProps) {
  const [firstWord, ...restWords] = title.split(" ");
  const restOfTitle = restWords.join(" ");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message}
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-background px-6",
        className
      )}
    >
      <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {firstWord}
        {restOfTitle && <span className="text-primary"> {restOfTitle}</span>}
      </p>

      <DrivingCarAnimation size="lg" />

      <p className="text-sm font-medium text-muted-foreground">{message}</p>
    </div>
  );
}
