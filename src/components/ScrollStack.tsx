"use client";

import React, { useCallback, useEffect, useRef } from "react";
import "./ScrollStack.css";

export interface ScrollStackItemProps {
  children: React.ReactNode;
  className?: string;
}

export function ScrollStackItem({ children, className = "" }: ScrollStackItemProps) {
  return (
    <div className={`scroll-stack-card ${className}`}>
      <div className="scroll-stack-dim-overlay" aria-hidden="true" />
      <div className="scroll-stack-content">{children}</div>
    </div>
  );
}

export interface ScrollStackProps {
  children: React.ReactNode;
  className?: string;
  theme?: "dark" | "light";
  stackPosition?: string;
  itemStackDistance?: number;
  itemDistance?: number;
  holdDistance?: number;
  itemScale?: number;
  baseScale?: number;
  dimAmount?: number;
  tilt?: number;
  rotationAmount?: number;
  blurAmount?: number;
  useWindowScroll?: boolean;
  smoothScroll?: boolean;
  snap?: boolean;
  onStackComplete?: () => void;
  onActiveIndexChange?: (index: number) => void;
  scrollContainerRef?: React.MutableRefObject<HTMLDivElement | null>;
}

function hasScrollableParent(target: EventTarget | null, boundary: HTMLElement): boolean {
  let node = target as HTMLElement | null;
  while (node && node !== boundary) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollable = overflowY === "auto" || overflowY === "scroll";
    if (isScrollable && node.scrollHeight > node.clientHeight + 2) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

export default function ScrollStack({
  children,
  className = "",
  theme = "dark",
  stackPosition = "15%",
  itemStackDistance = 24,
  itemDistance = 100,
  holdDistance = 200,
  itemScale = 0.05,
  baseScale = 0.8,
  dimAmount = 0.2,
  tilt = 0,
  rotationAmount = 0,
  blurAmount = 0,
  useWindowScroll = false,
  smoothScroll = true,
  snap = false,
  onStackComplete,
  onActiveIndexChange,
  scrollContainerRef,
}: ScrollStackProps) {
  const internalScrollerRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stackCompletedRef = useRef(false);
  const lastActiveIdxRef = useRef(-1);

  const assignScrollerRef = useCallback(
    (node: HTMLDivElement | null) => {
      internalScrollerRef.current = node;
      if (scrollContainerRef) {
        scrollContainerRef.current = node;
      }
    },
    [scrollContainerRef]
  );

  const items = React.Children.toArray(children);

  useEffect(() => {
    const scroller = internalScrollerRef.current;
    if (!scroller) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafTransformId: number | null = null;
    let rafWheelId: number | null = null;
    let snapTimeoutId: number | null = null;

    let targetScroll = useWindowScroll ? window.scrollY : scroller.scrollTop;
    let currentScroll = targetScroll;
    let isWheelGliding = false;

    const getStickyTopPx = (idx: number, containerHeight: number): number => {
      if (stackPosition.endsWith("%")) {
        const pct = parseFloat(stackPosition) / 100;
        return containerHeight * pct + idx * itemStackDistance;
      }
      const px = parseFloat(stackPosition) || 0;
      return px + idx * itemStackDistance;
    };

    const updateTransforms = () => {
      rafTransformId = null;
      const slots = slotRefs.current.filter(Boolean) as HTMLDivElement[];
      if (slots.length === 0) return;

      const containerHeight = useWindowScroll ? window.innerHeight : scroller.clientHeight;
      const containerTop = useWindowScroll ? 0 : scroller.getBoundingClientRect().top;

      const slotRects = slots.map((slot) => slot.getBoundingClientRect());
      let topMostActive = 0;

      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const card = slot.querySelector(".scroll-stack-card") as HTMLElement | null;
        if (!card) continue;

        const rect = slotRects[i];
        const stickyTop = getStickyTopPx(i, containerHeight);
        const relTop = rect.top - containerTop;

        // Track which card is currently closest to / at the active sticky position
        if (relTop <= stickyTop + 40) {
          topMostActive = i;
        }

        if (prefersReducedMotion) {
          card.style.transform = "none";
          card.style.filter = "none";
          card.style.setProperty("--scroll-stack-dim", "0");
          continue;
        }

        // Compute covered depth from subsequent cards approaching/overlapping this card
        let depth = 0;
        for (let j = i + 1; j < slots.length; j++) {
          const nextRect = slotRects[j];
          const nextStickyTop = getStickyTopPx(j, containerHeight);
          const nextRelTop = nextRect.top - containerTop;
          const travelSpan = Math.max(120, rect.height * 0.75);
          const overlap = Math.max(
            0,
            Math.min(1, 1 - (nextRelTop - nextStickyTop) / travelSpan)
          );
          depth += overlap;
        }

        const scale = Math.max(baseScale, 1 - depth * itemScale);
        const dim = Math.min(0.85, 1 - Math.pow(1 - dimAmount, depth));
        const rot =
          rotationAmount !== 0
            ? (i % 2 === 0 ? 1 : -1) * Math.min(8, depth * rotationAmount)
            : 0;
        const tiltDeg = tilt !== 0 ? Math.min(12, depth * tilt) : 0;
        const blur = blurAmount > 0 ? Math.min(8, depth * blurAmount) : 0;

        let transform = `scale(${scale.toFixed(4)})`;
        if (tiltDeg !== 0) {
          transform = `perspective(1200px) rotateX(${tiltDeg.toFixed(2)}deg) ${transform}`;
        }
        if (rot !== 0) {
          transform = `${transform} rotateZ(${rot.toFixed(2)}deg)`;
        }

        card.style.transform = transform;
        card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
        card.style.setProperty("--scroll-stack-dim", dim.toFixed(4));
      }

      if (topMostActive !== lastActiveIdxRef.current) {
        lastActiveIdxRef.current = topMostActive;
        onActiveIndexChange?.(topMostActive);
      }

      // Check completion when final card locks into place
      const lastSlot = slots[slots.length - 1];
      if (lastSlot) {
        const lastRect = slotRects[slots.length - 1];
        const lastSticky = getStickyTopPx(slots.length - 1, containerHeight);
        const locked = lastRect.top - containerTop <= lastSticky + 8;
        if (locked && !stackCompletedRef.current) {
          stackCompletedRef.current = true;
          onStackComplete?.();
        } else if (!locked && stackCompletedRef.current) {
          stackCompletedRef.current = false;
        }
      }
    };

    const scheduleUpdate = () => {
      if (rafTransformId === null) {
        rafTransformId = requestAnimationFrame(updateTransforms);
      }
    };

    const runSnap = () => {
      if (!snap || prefersReducedMotion) return;
      const slots = slotRefs.current.filter(Boolean) as HTMLDivElement[];
      if (slots.length === 0) return;

      const containerHeight = useWindowScroll ? window.innerHeight : scroller.clientHeight;
      const containerTop = useWindowScroll ? 0 : scroller.getBoundingClientRect().top;
      const scrollY = useWindowScroll ? window.scrollY : scroller.scrollTop;

      let bestDelta = Infinity;
      for (let i = 0; i < slots.length; i++) {
        const rect = slots[i].getBoundingClientRect();
        const stickyTop = getStickyTopPx(i, containerHeight);
        const delta = rect.top - containerTop - stickyTop;
        if (Math.abs(delta) < Math.abs(bestDelta)) {
          bestDelta = delta;
        }
      }

      if (Math.abs(bestDelta) > 4 && Math.abs(bestDelta) < 220) {
        if (useWindowScroll) {
          window.scrollTo({ top: scrollY + bestDelta, behavior: "smooth" });
        } else {
          scroller.scrollTo({ top: scrollY + bestDelta, behavior: "smooth" });
        }
      }
    };

    const handleScroll = () => {
      if (!isWheelGliding) {
        targetScroll = useWindowScroll ? window.scrollY : scroller.scrollTop;
        currentScroll = targetScroll;
      }
      scheduleUpdate();
      if (snap) {
        if (snapTimeoutId !== null) window.clearTimeout(snapTimeoutId);
        snapTimeoutId = window.setTimeout(runSnap, 140);
      }
    };

    const stepWheelGlide = () => {
      const diff = targetScroll - currentScroll;
      if (Math.abs(diff) < 0.5) {
        currentScroll = targetScroll;
        if (useWindowScroll) {
          window.scrollTo(0, currentScroll);
        } else {
          scroller.scrollTop = currentScroll;
        }
        isWheelGliding = false;
        rafWheelId = null;
        scheduleUpdate();
        if (snap) {
          if (snapTimeoutId !== null) window.clearTimeout(snapTimeoutId);
          snapTimeoutId = window.setTimeout(runSnap, 90);
        }
        return;
      }

      currentScroll += diff * 0.14;
      if (useWindowScroll) {
        window.scrollTo(0, currentScroll);
      } else {
        scroller.scrollTop = currentScroll;
      }
      scheduleUpdate();
      rafWheelId = requestAnimationFrame(stepWheelGlide);
    };

    const handleWheel = (e: WheelEvent) => {
      if (!smoothScroll || prefersReducedMotion) return;
      if (e.ctrlKey || Math.abs(e.deltaY) < 1) return;
      if (!useWindowScroll && hasScrollableParent(e.target, scroller)) return;

      const maxScroll = useWindowScroll
        ? document.documentElement.scrollHeight - window.innerHeight
        : scroller.scrollHeight - scroller.clientHeight;

      if (maxScroll <= 0) return;

      e.preventDefault();
      if (!isWheelGliding) {
        currentScroll = useWindowScroll ? window.scrollY : scroller.scrollTop;
        targetScroll = currentScroll;
      }

      targetScroll = Math.max(0, Math.min(maxScroll, targetScroll + e.deltaY));
      isWheelGliding = true;
      if (rafWheelId === null) {
        rafWheelId = requestAnimationFrame(stepWheelGlide);
      }
    };

    const scrollTarget: Window | HTMLElement = useWindowScroll ? window : scroller;
    scrollTarget.addEventListener("scroll", handleScroll, { passive: true });
    scrollTarget.addEventListener("wheel", handleWheel as EventListener, { passive: false });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    // Initial layout pass
    scheduleUpdate();

    return () => {
      scrollTarget.removeEventListener("scroll", handleScroll);
      scrollTarget.removeEventListener("wheel", handleWheel as EventListener);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafTransformId !== null) cancelAnimationFrame(rafTransformId);
      if (rafWheelId !== null) cancelAnimationFrame(rafWheelId);
      if (snapTimeoutId !== null) window.clearTimeout(snapTimeoutId);
    };
  }, [
    baseScale,
    blurAmount,
    dimAmount,
    itemScale,
    itemStackDistance,
    onActiveIndexChange,
    onStackComplete,
    rotationAmount,
    smoothScroll,
    snap,
    stackPosition,
    tilt,
    useWindowScroll,
    items.length,
  ]);

  return (
    <div
      ref={assignScrollerRef}
      data-lenis-prevent
      data-theme={theme}
      data-window-scroll={useWindowScroll ? "true" : "false"}
      className={`scroll-stack-scroller ${className}`}
    >
      <div className="scroll-stack-inner">
        {items.map((child, idx) => (
          <div
            key={(child as React.ReactElement)?.key ?? idx}
            ref={(el) => {
              slotRefs.current[idx] = el;
            }}
            className="scroll-stack-slot"
            style={{
              top: stackPosition.endsWith("%")
                ? `calc(${stackPosition} + ${idx * itemStackDistance}px)`
                : `${(parseFloat(stackPosition) || 0) + idx * itemStackDistance}px`,
              marginBottom: idx < items.length - 1 ? `${itemDistance}px` : "0px",
              zIndex: idx + 1,
            }}
          >
            {child}
          </div>
        ))}

        {/* Bottom hold spacer so the final card stays pinned before exiting */}
        <div style={{ height: `${holdDistance}px` }} aria-hidden="true" />
      </div>
    </div>
  );
}
