"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import "./OptionWheel.css";

export interface OptionWheelProps {
  items: string[];
  value?: number;
  defaultIndex?: number;
  onChange?: (index: number, item: string) => void;
  side?: "left" | "right";
  inset?: number;
  fontSize?: number;
  spacing?: number;
  curve?: number;
  tilt?: number;
  smoothing?: number;
  fade?: number;
  minOpacity?: number;
  blur?: number;
  loop?: boolean;
  draggable?: boolean;
  activeColor?: string;
  textColor?: string;
  soundUrl?: string;
  soundVolume?: number;
  className?: string;
}

function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

function shortestWrappedDelta(pos: number, itemIndex: number, count: number): number {
  let d = itemIndex - (pos % count);
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

export default function OptionWheel({
  items,
  value,
  defaultIndex = 0,
  onChange,
  side = "left",
  inset = 60,
  fontSize = 2.6,
  spacing = 1.45,
  curve = 1,
  tilt = 6,
  smoothing = 180,
  fade = 0.25,
  minOpacity = 0.08,
  blur = 1.8,
  loop = true,
  draggable = true,
  activeColor = "#B7471F",
  textColor = "#737373",
  soundUrl,
  soundVolume = 0.25,
  className = "",
}: OptionWheelProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const snapTimerRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number>(0);
  const lastNotifiedIndexRef = useRef<number>(defaultIndex);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const count = items.length;
  const initialIdx = wrapIndex(value ?? defaultIndex, Math.max(1, count));
  const targetPosRef = useRef<number>(initialIdx);
  const currentPosRef = useRef<number>(initialIdx);
  const [activeIndex, setActiveIndex] = useState<number>(initialIdx);

  // Drag state
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startY: number;
    lastY: number;
    totalMove: number;
    wasDragged: boolean;
  }>({
    active: false,
    pointerId: null,
    startY: 0,
    lastY: 0,
    totalMove: 0,
    wasDragged: false,
  });

  useEffect(() => {
    if (soundUrl && typeof Audio !== "undefined") {
      const audio = new Audio(soundUrl);
      audio.volume = Math.max(0, Math.min(1, soundVolume));
      audioRef.current = audio;
    } else {
      audioRef.current = null;
    }
  }, [soundUrl, soundVolume]);

  const playTick = useCallback(() => {
    if (!audioRef.current) return;
    const now = performance.now();
    if (now - lastTickTimeRef.current < 45) return;
    lastTickTimeRef.current = now;
    try {
      audioRef.current.currentTime = 0;
      void audioRef.current.play();
    } catch {
      // Ignore autoplay blocks
    }
  }, []);

  const clampTarget = useCallback(
    (pos: number) => {
      if (loop || count <= 0) return pos;
      return Math.max(0, Math.min(count - 1, pos));
    },
    [count, loop]
  );

  const commitIndex = useCallback(
    (rawPos: number, notify: boolean) => {
      if (count <= 0) return;
      const idx = loop ? wrapIndex(Math.round(rawPos), count) : Math.max(0, Math.min(count - 1, Math.round(rawPos)));
      if (idx !== lastNotifiedIndexRef.current) {
        lastNotifiedIndexRef.current = idx;
        setActiveIndex(idx);
        playTick();
        if (notify) {
          onChange?.(idx, items[idx]);
        }
      }
    },
    [count, items, loop, onChange, playTick]
  );

  const selectIndex = useCallback(
    (index: number, notify = true) => {
      if (count <= 0) return;
      const targetIdx = loop ? wrapIndex(index, count) : Math.max(0, Math.min(count - 1, index));
      if (loop) {
        const delta = shortestWrappedDelta(targetPosRef.current, targetIdx, count);
        targetPosRef.current = targetPosRef.current + delta;
      } else {
        targetPosRef.current = targetIdx;
      }
      commitIndex(targetPosRef.current, notify);
    },
    [commitIndex, count, loop]
  );

  // Sync when controlled `value` changes externally (e.g. scroll)
  useEffect(() => {
    if (typeof value !== "number" || count <= 0) return;
    const normalized = wrapIndex(value, count);
    if (normalized !== lastNotifiedIndexRef.current) {
      selectIndex(normalized, false);
    }
  }, [count, selectIndex, value]);

  // Single rAF exponential smoothing loop (`runFrame`)
  useEffect(() => {
    if (count <= 0) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let lastTime = performance.now();
    const itemStepPx = fontSize * 16 * spacing;
    const radiusPx = Math.max(180, itemStepPx * 5.2) / Math.max(0.25, curve);

    const runFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (prefersReduced) {
        currentPosRef.current = targetPosRef.current;
      } else {
        const rate = 1000 / Math.max(24, smoothing);
        const alpha = 1 - Math.exp(-rate * dt);
        currentPosRef.current += (targetPosRef.current - currentPosRef.current) * alpha;
      }

      const pos = currentPosRef.current;
      const dir = side === "left" ? 1 : -1;

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const delta = loop ? shortestWrappedDelta(pos, i, count) : i - pos;
        const absDelta = Math.abs(delta);

        // Circular arc coordinates
        const angleRad = (delta * itemStepPx) / radiusPx;
        const y = Math.sin(angleRad) * radiusPx;
        const arcOffset = (1 - Math.cos(angleRad)) * radiusPx * curve * 0.68;
        const x = dir * (inset - arcOffset);
        const rotateDeg = dir * delta * tilt;

        // Proximity 1 at center -> 0 away
        const proximity = Math.max(0, 1 - absDelta * 0.9);
        const opacity = Math.max(minOpacity, 1 - absDelta * fade);
        const itemBlur = prefersReduced ? 0 : Math.min(8, absDelta * blur);

        el.style.transform = `translate3d(${x.toFixed(2)}px, calc(-50% + ${y.toFixed(2)}px), 0) rotate(${rotateDeg.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = itemBlur > 0.05 ? `blur(${itemBlur.toFixed(2)}px)` : "none";
        el.style.setProperty("--ow-p", proximity.toFixed(3));
        el.style.pointerEvents = opacity <= minOpacity + 0.02 ? "none" : "auto";
      }

      rafRef.current = requestAnimationFrame(runFrame);
    };

    rafRef.current = requestAnimationFrame(runFrame);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [blur, count, curve, fade, fontSize, inset, loop, minOpacity, side, smoothing, spacing, tilt]);

  // Non-passive wheel listener with 140ms auto-snap detent
  useEffect(() => {
    const root = rootRef.current;
    if (!root || count <= 0) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const step = (e.deltaY || e.deltaX) * 0.0085;
      targetPosRef.current = clampTarget(targetPosRef.current + step);
      commitIndex(targetPosRef.current, true);

      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
      snapTimerRef.current = window.setTimeout(() => {
        const snapped = clampTarget(Math.round(targetPosRef.current));
        targetPosRef.current = snapped;
        commitIndex(snapped, true);
      }, 140);
    };

    root.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      root.removeEventListener("wheel", handleWheel);
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, [clampTarget, commitIndex, count]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || count <= 0) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      totalMove: 0,
      wasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dy = e.clientY - drag.lastY;
    drag.lastY = e.clientY;
    drag.totalMove += Math.abs(dy);

    if (drag.totalMove > 4) {
      drag.wasDragged = true;
      const itemStepPx = Math.max(24, fontSize * 16 * spacing);
      targetPosRef.current = clampTarget(targetPosRef.current - dy / itemStepPx);
      commitIndex(targetPosRef.current, true);
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    drag.active = false;
    drag.pointerId = null;

    if (drag.wasDragged) {
      const snapped = clampTarget(Math.round(targetPosRef.current));
      targetPosRef.current = snapped;
      commitIndex(snapped, true);
      window.setTimeout(() => {
        dragStateRef.current.wasDragged = false;
      }, 50);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (count <= 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectIndex(activeIndex + 1, true);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectIndex(activeIndex - 1, true);
    }
  };

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label="Project selector wheel"
      data-side={side}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onKeyDown={handleKeyDown}
      style={
        {
          "--ow-active": activeColor,
          "--ow-text": textColor,
        } as React.CSSProperties
      }
      className={`ow-root ${className}`}
    >
      <div className="ow-indicator" aria-hidden="true" />
      <div className="ow-stage">
        {items.map((label, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={`${label}-${idx}`}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="option"
              aria-selected={isActive}
              data-active={isActive ? "true" : "false"}
              onClick={() => {
                if (dragStateRef.current.wasDragged) return;
                selectIndex(idx, true);
              }}
              style={{ fontSize: `${fontSize}rem` }}
              className="ow-item"
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
