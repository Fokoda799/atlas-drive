"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { CarFront } from "lucide-react";

const THUMB = 26; // car size in px
const PAD = 8; // space above/below the car's travel

/**
 * A fixed "road" on the edge of the screen. The car moves down it as the page
 * scrolls, and can be dragged. The native scrollbar is hidden by the CSS
 * (mouse users only), and normal scrolling (wheel, keyboard, touch) is
 * untouched, so this is decorative for assistive tech: aria-hidden.
 *
 * It sits on the inline-end edge, so it moves to the left in RTL like the
 * native scrollbar does.
 */
export function RoadScrollbar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ offset: number } | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      const travel = track.clientHeight - THUMB - PAD * 2;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      thumb.style.transform = `translateY(${PAD + p * travel}px)`;
      track.style.opacity = max > 1 ? "1" : "0";
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(document.documentElement);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, []);

  const scrollToPointer = (clientY: number) => {
    const track = trackRef.current;
    if (!track || !drag.current) return;
    const rect = track.getBoundingClientRect();
    const travel = track.clientHeight - THUMB - PAD * 2;
    const ratio = Math.min(
      1,
      Math.max(0, (clientY - rect.top - drag.current.offset - PAD) / travel),
    );
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // "instant" overrides any scroll-behavior: smooth in your CSS
    window.scrollTo({ top: ratio * max, behavior: "instant" as ScrollBehavior });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;
    track.setPointerCapture(e.pointerId);
    const r = thumb.getBoundingClientRect();
    const onThumb = e.clientY >= r.top && e.clientY <= r.bottom;
    drag.current = { offset: onThumb ? e.clientY - r.top : THUMB / 2 };
    track.dataset.dragging = "true";
    scrollToPointer(e.clientY);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) scrollToPointer(e.clientY);
  };

  const endDrag = () => {
    drag.current = null;
    if (trackRef.current) trackRef.current.dataset.dragging = "false";
  };

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="road-scroll fixed inset-y-0 end-0 z-50 w-5 cursor-pointer touch-none select-none transition-opacity"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="road-scroll__lane" />
      <div
        ref={thumbRef}
        className="absolute inset-x-0 top-0 flex justify-center will-change-transform"
      >
        <div
          className="road-scroll__car flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-2 ring-secondary"
          style={{ width: THUMB, height: THUMB }}
        >
          <CarFront size={14} strokeWidth={2.4} />
        </div>
      </div>
    </div>
  );
}
