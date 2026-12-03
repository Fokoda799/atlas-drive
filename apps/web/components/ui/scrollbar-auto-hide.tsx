"use client";

import { useEffect } from "react";

const EDGE = 40; // px from the window edge that count as "near the scrollbar"
const HIDE_MS = 900; // how long it stays after the last scroll

/**
 * Toggles two classes on <html> for the road scrollbar CSS:
 *  - is-scrolling:       while the page is scrolling (+ HIDE_MS)
 *  - is-scrollbar-near:  while the mouse is near the scrollbar edge
 * Render it once in your layout. It renders nothing.
 */
export function ScrollbarAutoHide() {
  useEffect(() => {
    const root = document.documentElement;
    let timer: number | undefined;

    const onScroll = () => {
      root.classList.add("is-scrolling");
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => root.classList.remove("is-scrolling"),
        HIDE_MS,
      );
    };

    const isNear = (x: number) => {
      // the scrollbar is on the left in RTL, like the native one
      const rtl = getComputedStyle(root).direction === "rtl";
      return rtl ? x <= EDGE : window.innerWidth - x <= EDGE;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      root.classList.toggle("is-scrollbar-near", isNear(e.clientX));
    };

    // The pointer moving ONTO the native scrollbar fires no move events, so
    // only hide when it really leaves the window.
    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget !== null) return;
      const inside =
        e.clientX >= 0 &&
        e.clientX <= window.innerWidth &&
        e.clientY >= 0 &&
        e.clientY <= window.innerHeight;
      if (!inside) root.classList.remove("is-scrollbar-near");
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseout", onMouseOut);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseout", onMouseOut);
      root.classList.remove("is-scrolling", "is-scrollbar-near");
    };
  }, []);

  return null;
}
