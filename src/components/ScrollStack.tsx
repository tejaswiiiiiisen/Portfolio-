"use client";

import React, {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import "./ScrollStack.css";

export interface ScrollStackItemProps {
  children: React.ReactNode;
  className?: string;
}

export function ScrollStackItem({ children, className = "" }: ScrollStackItemProps) {
  return <div className={`scroll-stack-item-inner ${className}`}>{children}</div>;
}

export interface ScrollStackProps {
  children: React.ReactNode;
  className?: string;
  theme?: "dark" | "light";
  stackPosition?: string | number;
  itemDistance?: number;
  itemStackDistance?: number;
  itemScale?: number;
  baseScale?: number;
  dimAmount?: number;
  rotationAmount?: number;
  blurAmount?: number;
  tiltAmount?: number;
  holdDistance?: number;
  useWindowScroll?: boolean;
  smoothScroll?: boolean;
  snap?: boolean;
  onStackComplete?: () => void;
}

function parseStackPositionPx(
  stackPosition: string | number,
  viewportHeight: number
): number {
  if (typeof stackPosition === "number") return stackPosition;
  const trimmed = stackPosition.trim();
  if (trimmed.endsWith("%")) {
    const pct = parseFloat(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? (pct / 100) * viewportHeight : viewportHeight * 0.15;
  }
  const px = parseFloat(trimmed);
  return Number.isFinite(px) ? px : viewportHeight * 0.15;
}

function isScrollableAncestor(
  target: EventTarget | null,
  root: HTMLElement | null
): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== root && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const canScroll =
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 2;
    if (canScroll) return true;
    el = el.parentElement;
  }
  return false;
}

export default function ScrollStack({
  children,
  className = "",
  theme = "dark",
  stackPosition = "15%",
  itemDistance = 100,
  itemStackDistance = 24,
  itemScale = 0.05,
  baseScale = 0.8,
  dimAmount = 0.2,
  rotationAmount = 0,
  blurAmount = 0,
  tiltAmount = 0,
  holdDistance = 200,
  useWindowScroll = true,
  smoothScroll = true,
  snap = false,
  onStackComplete,
}: ScrollStackProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stackCompletedRef = useRef(false);

  const items = useMemo(
    () => Children.toArray(children).filter((child) => isValidElement(child)),
    [children]
  );

  const updateTransforms = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const viewportH = useWindowScroll ? window.innerHeight : container.clientHeight;
    const containerTop = useWindowScroll
      ? 0
      : container.getBoundingClientRect().top;
    const baseTop = parseStackPositionPx(stackPosition, viewportH);

    const slotRects = slotRefs.current
      .slice(0, items.length)
      .map((slot) => (slot ? slot.getBoundingClientRect() : null));

    for (let i = 0; i < items.length; i++) {
      const card = cardRefs.current[i];
      const slot = slotRefs.current[i];
      const rect = slotRects[i];
      if (!card || !slot || !rect) continue;

      const stickyTop = baseTop + i * itemStackDistance;
      slot.style.top = `${stickyTop}px`;

      // Calculate covered depth from subsequent cards pushing up over card i
      let coveredDepth = 0;
      for (let j = i + 1; j < items.length; j++) {
        const nextRect = slotRects[j];
        if (!nextRect) continue;
        const nextStickyTop = baseTop + j * itemStackDistance;
        const nextRelativeTop = nextRect.top - containerTop;
        const triggerStart = nextStickyTop + itemDistance + (card.offsetHeight || 320) * 0.35;
        const progress = Math.max(
          0,
          Math.min(1, (triggerStart - nextRelativeTop) / Math.max(120, itemDistance + 140))
        );
        coveredDepth += progress;
      }

      const scale = Math.max(baseScale, 1 - coveredDepth * itemScale);
      const dim =
        dimAmount > 0 ? Math.max(0, Math.min(0.85, 1 - Math.exp(-coveredDepth * dimAmount))) : 0;
      const rot =
        rotationAmount !== 0
          ? (i % 2 === 0 ? 1 : -1) * coveredDepth * rotationAmount
          : 0;
      const tilt = tiltAmount !== 0 ? coveredDepth * tiltAmount : 0;
      const blur = blurAmount > 0 ? Math.min(8, coveredDepth * blurAmount) : 0;

      const transforms: string[] = [];
      if (tilt !== 0) {
        transforms.push(`perspective(1200px) rotateX(${tilt.toFixed(2)}deg)`);
      }
      transforms.push(`scale(${scale.toFixed(4)})`);
      if (rot !== 0) {
        transforms.push(`rotate(${rot.toFixed(2)}deg)`);
      }

      card.style.transform = transforms.join(" ");
      card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
      card.style.setProperty("--scroll-stack-dim", dim.toFixed(4));
    }

    // Check if the final card is locked into its sticky position
    if (items.length > 0) {
      const lastIndex = items.length - 1;
      const lastRect = slotRects[lastIndex];
      const lastStickyTop = baseTop + lastIndex * itemStackDistance;
      if (lastRect) {
        const relTop = lastRect.top - containerTop;
        const locked = relTop <= lastStickyTop + 4;
        if (locked && !stackCompletedRef.current) {
          stackCompletedRef.current = true;
          onStackComplete?.();
        } else if (!locked && stackCompletedRef.current) {
          stackCompletedRef.current = false;
        }
      }
    }
  }, [
    baseScale,
    blurAmount,
    dimAmount,
    itemDistance,
    itemScale,
    itemStackDistance,
    items.length,
    onStackComplete,
    rotationAmount,
    stackPosition,
    tiltAmount,
    useWindowScroll,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId: number | null = null;
    let wheelRafId: number | null = null;
    let snapTimer: number | null = null;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const getScrollTop = () =>
      useWindowScroll ? window.scrollY : container.scrollTop;

    const setScrollTop = (val: number) => {
      if (useWindowScroll) {
        window.scrollTo(0, val);
      } else {
        container.scrollTop = val;
      }
    };

    let targetScroll = getScrollTop();
    let currentScroll = targetScroll;

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        updateTransforms();
      });
    };

    const runSnap = () => {
      if (!snap || prefersReduced || items.length === 0) return;
      const viewportH = useWindowScroll ? window.innerHeight : container.clientHeight;
      const baseTop = parseStackPositionPx(stackPosition, viewportH);
      const containerTop = useWindowScroll ? 0 : container.getBoundingClientRect().top;

      let closestDelta = Infinity;
      for (let i = 0; i < items.length; i++) {
        const slot = slotRefs.current[i];
        if (!slot) continue;
        const relTop = slot.getBoundingClientRect().top - containerTop;
        const stickyTop = baseTop + i * itemStackDistance;
        const delta = relTop - stickyTop;
        if (Math.abs(delta) < Math.abs(closestDelta)) {
          closestDelta = delta;
        }
      }

      if (Math.abs(closestDelta) > 4 && Math.abs(closestDelta) < itemDistance * 0.85) {
        const dest = getScrollTop() + closestDelta;
        if (useWindowScroll) {
          window.scrollTo({ top: dest, behavior: "smooth" });
        } else {
          container.scrollTo({ top: dest, behavior: "smooth" });
        }
      }
    };

    const onScroll = () => {
      scheduleUpdate();
      if (wheelRafId === null) {
        currentScroll = getScrollTop();
        targetScroll = currentScroll;
      }
      if (snap) {
        if (snapTimer !== null) window.clearTimeout(snapTimer);
        snapTimer = window.setTimeout(runSnap, 140);
      }
    };

    const animateWheel = () => {
      const diff = targetScroll - currentScroll;
      if (Math.abs(diff) < 0.5) {
        currentScroll = targetScroll;
        setScrollTop(currentScroll);
        wheelRafId = null;
        scheduleUpdate();
        return;
      }
      currentScroll += diff * 0.14;
      setScrollTop(currentScroll);
      scheduleUpdate();
      wheelRafId = requestAnimationFrame(animateWheel);
    };

    const onWheel = (e: WheelEvent) => {
      if (!smoothScroll || prefersReduced) return;
      if (e.ctrlKey || Math.abs(e.deltaY) < 0.5) return;
      if (isScrollableAncestor(e.target, useWindowScroll ? null : container)) return;

      // Only intercept contained scroll containers (or when explicitly inside stack in window mode)
      if (!useWindowScroll) {
        const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
        const atTop = container.scrollTop <= 0 && e.deltaY < 0;
        const atBottom = container.scrollTop >= maxScroll - 1 && e.deltaY > 0;
        if (atTop || atBottom) return;

        e.preventDefault();
        targetScroll = Math.max(0, Math.min(maxScroll, targetScroll + e.deltaY));
        if (wheelRafId === null) {
          currentScroll = getScrollTop();
          wheelRafId = requestAnimationFrame(animateWheel);
        }
      }
    };

    const scrollTarget: Window | HTMLElement = useWindowScroll ? window : container;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    if (!useWindowScroll && smoothScroll) {
      container.addEventListener("wheel", onWheel, { passive: false });
    }

    updateTransforms();

    return () => {
      scrollTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleUpdate);
      if (!useWindowScroll && smoothScroll) {
        container.removeEventListener("wheel", onWheel);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (wheelRafId !== null) cancelAnimationFrame(wheelRafId);
      if (snapTimer !== null) window.clearTimeout(snapTimer);
    };
  }, [
    itemDistance,
    itemStackDistance,
    items.length,
    smoothScroll,
    snap,
    stackPosition,
    updateTransforms,
    useWindowScroll,
  ]);

  return (
    <div
      ref={containerRef}
      data-theme={theme}
      data-window-scroll={useWindowScroll ? "true" : "false"}
      style={
        {
          "--ss-item-distance": `${itemDistance}px`,
          "--ss-hold-distance": `${holdDistance}px`,
        } as React.CSSProperties
      }
      className={`scroll-stack-container ${className}`}
    >
      <div className="scroll-stack-inner">
        {items.map((child, idx) => (
          <div
            key={idx}
            ref={(el) => {
              slotRefs.current[idx] = el;
            }}
            className="scroll-stack-slot"
            style={{ zIndex: idx + 1 }}
          >
            <div
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="scroll-stack-card"
            >
              <div className="scroll-stack-dim" aria-hidden="true" />
              <div className="scroll-stack-content">{child}</div>
            </div>
          </div>
        ))}
        <div className="scroll-stack-spacer" aria-hidden="true" />
      </div>
    </div>
  );
}
