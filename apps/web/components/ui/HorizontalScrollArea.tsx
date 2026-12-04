"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface HorizontalScrollAreaProps {
  children: ReactNode;
  className?: string;
}

export function HorizontalScrollArea({
  children,
  className = "",
}: HorizontalScrollAreaProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);
    const dragOffsetRef = useRef(0);
    const isDraggingRef = useRef(false);
    const hasDraggedRef = useRef(false);
    const startXRef = useRef(0);
    const startScrollLeftRef = useRef(0);

  const [scrollState, setScrollState] = useState({
    thumbWidth: 100,
    thumbPosition: 0,
    isScrollable: false,
  });

  const updateScrollbar = useCallback(() => {
    const container = scrollRef.current;

    if (!container) return;

    const { scrollWidth, clientWidth, scrollLeft } = container;

    const isScrollable = scrollWidth > clientWidth;

    if (!isScrollable) {
      setScrollState({
        thumbWidth: 100,
        thumbPosition: 0,
        isScrollable: false,
      });
      return;
    }

    const thumbWidth = (clientWidth / scrollWidth) * 100;
    const maxScroll = scrollWidth - clientWidth;
    const maxPosition = 100 - thumbWidth;

    setScrollState({
      thumbWidth,
      thumbPosition: (scrollLeft / maxScroll) * maxPosition,
      isScrollable: true,
    });
  }, []);

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    const observer = new ResizeObserver(updateScrollbar);

    observer.observe(container);

    if (container.firstElementChild) {
      observer.observe(container.firstElementChild);
    }

    container.addEventListener("scroll", updateScrollbar);

    updateScrollbar();

    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", updateScrollbar);
    };
  }, [updateScrollbar]);

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const track = trackRef.current;
    const container = scrollRef.current;

    if (!track || !container) return;

    const trackRect = track.getBoundingClientRect();
    const thumbWidth = trackRect.width * (scrollState.thumbWidth / 100);
    const thumbLeft =
      trackRect.width * (scrollState.thumbPosition / 100);

    const isThumb = (event.target as HTMLElement).dataset.thumb === "true";

    if (isThumb) {
      draggingRef.current = true;
      dragOffsetRef.current = event.clientX - trackRect.left - thumbLeft;
      event.currentTarget.setPointerCapture(event.pointerId);
    } else {
      const clickPosition = event.clientX - trackRect.left;
      const newPosition = Math.max(
        0,
        Math.min(clickPosition - thumbWidth / 2, trackRect.width - thumbWidth),
      );

      container.scrollLeft =
        (newPosition / (trackRect.width - thumbWidth)) *
        (container.scrollWidth - container.clientWidth);
    }
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (!draggingRef.current) return;

    const track = trackRef.current;
    const container = scrollRef.current;

    if (!track || !container) return;

    const trackWidth = track.clientWidth;
    const thumbWidth = trackWidth * (scrollState.thumbWidth / 100);
    const maxThumbPosition = trackWidth - thumbWidth;

    const pointerPosition =
      event.clientX - track.getBoundingClientRect().left;

    const newThumbPosition = Math.max(
      0,
      Math.min(pointerPosition - dragOffsetRef.current, maxThumbPosition),
    );

    container.scrollLeft =
      (newThumbPosition / maxThumbPosition) *
      (container.scrollWidth - container.clientWidth);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleContentPointerDown = (
  event: React.PointerEvent<HTMLDivElement>,
) => {
  // Only enable click-and-drag for the left mouse button.
  if (event.pointerType !== "mouse" || event.button !== 0) return;

  const container = scrollRef.current;
  if (!container || container.scrollWidth <= container.clientWidth) return;

  isDraggingRef.current = true;
  hasDraggedRef.current = false;
  startXRef.current = event.clientX;
  startScrollLeftRef.current = container.scrollLeft;

  container.setPointerCapture(event.pointerId);
};

    const handleContentPointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
    ) => {
    if (!isDraggingRef.current) return;

    const container = scrollRef.current;
    if (!container) return;

    const deltaX = event.clientX - startXRef.current;

    if (Math.abs(deltaX) > 5) {
        hasDraggedRef.current = true;
    }

    if (hasDraggedRef.current) {
        container.scrollLeft = startScrollLeftRef.current - deltaX;
    }
        };

        const handleContentPointerUp = () => {
        isDraggingRef.current = false;
        };

        const handleContentClickCapture = (
        event: React.MouseEvent<HTMLDivElement>,
        ) => {
        if (!hasDraggedRef.current) return;

        event.preventDefault();
        event.stopPropagation();
        hasDraggedRef.current = false;
    };

  return (
    <div className="w-full">
      <div
        ref={scrollRef}
        className={`custom-scroll-container ${
            isDraggingRef.current ? "cursor-grabbing select-none" : "cursor-grab"
        } ${className}`}
        onPointerDown={handleContentPointerDown}
        onPointerMove={handleContentPointerMove}
        onPointerUp={handleContentPointerUp}
        onPointerCancel={handleContentPointerUp}
        onClickCapture={handleContentClickCapture}
      >
        {children}
      </div>

      {scrollState.isScrollable && (
        <div
          ref={trackRef}
          className="custom-scroll-track"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div
            data-thumb="true"
            className="custom-scroll-thumb"
            style={{
              width: `${scrollState.thumbWidth}%`,
              left: `${scrollState.thumbPosition}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}
