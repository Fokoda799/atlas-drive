"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { DrivingCarAnimation } from "@/components/loading/app-loading";

interface LoadingOverlayProps {
  isLoading: boolean;
  /** Pass a translated string from the call site — see usage examples below. */
  message?: string;
  className?: string;
}

/**
 * Plain, controlled overlay: it does exactly what its `isLoading` prop
 * says, nothing more. Use this directly wherever you already have a
 * pending flag close at hand — e.g. `useTransition()`'s `isPending`, or a
 * `isSubmitting` state around a single form.
 */
export function LoadingOverlay({
  isLoading,
  message = "Processing your request…",
  className,
}: LoadingOverlayProps) {
  // Lock page scroll while the overlay is up — same pattern already used
  // in RentalDateTimeModal, kept here for consistency. Hooks always run in
  // the same order, so this stays above the early return below.
  useEffect(() => {
    if (!isLoading) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-busy="true"
      className={cn(
        // z-[200]: intentionally above the z-[100] used by modals like
        // RentalDateTimeModal, so a save/submit triggered from inside a
        // modal still covers the whole screen, not just the modal.
        // Bracketed on purpose — z-100 (no brackets) isn't a real
        // Tailwind class and silently compiles to nothing.
        "fixed inset-0 z-[200] flex items-center justify-center bg-background/70 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-8 py-6 shadow-2xl">
        <DrivingCarAnimation size="sm" />
        <p className="text-sm font-medium text-foreground">{message}</p>
      </div>
    </div>
  );
}

interface LoadingOverlayContextValue {
  /** Show the overlay, optionally with a message. */
  show: (message?: string) => void;
  /** Hide the overlay. */
  hide: () => void;
}

const LoadingOverlayContext = createContext<LoadingOverlayContextValue | null>(null);

/**
 * Mount this once near the root of the app (e.g. in app/layout.tsx,
 * inside your locale/theme providers). It renders a single LoadingOverlay
 * that any component below it can trigger via useLoadingOverlay() —
 * no prop drilling, no per-page overlay instance.
 */
export function LoadingOverlayProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ visible: boolean; message?: string }>({
    visible: false,
  });

  const show = useCallback((message?: string) => {
    setState({ visible: true, message });
  }, []);

  const hide = useCallback(() => {
    setState((current) => ({ ...current, visible: false }));
  }, []);

  // Memoized so components consuming only `show`/`hide` don't re-render
  // just because `state` changed.
  const value = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <LoadingOverlayContext.Provider value={value}>
      {children}
      <LoadingOverlay isLoading={state.visible} message={state.message} />
    </LoadingOverlayContext.Provider>
  );
}

/** Call from any client component under LoadingOverlayProvider. */
export function useLoadingOverlay() {
  const context = useContext(LoadingOverlayContext);

  if (!context) {
    throw new Error("useLoadingOverlay must be used inside a LoadingOverlayProvider");
  }

  return context;
}
