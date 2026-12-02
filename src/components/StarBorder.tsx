"use client";

import React, { useEffect, useRef } from "react";
import "./StarBorder.css";

const BLEED = 48;

export interface StarBorderProps {
  as?: React.ElementType;
  children: React.ReactNode;
  color?: string;
  trailColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  duration?: number;
  direction?: "clockwise" | "counterclockwise";
  stars?: number;
  trailLength?: number;
  thickness?: number;
  radius?: number;
  glow?: number;
  hover?: "lap" | "none";
  sparkle?: boolean;
  clickPulse?: boolean;
  theme?: "dark" | "light";
  block?: boolean;
  className?: string;
  innerClassName?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  ariaLabel?: string;
}

interface PerimeterMetrics {
  w: number;
  h: number;
  r: number;
  straightW: number;
  straightH: number;
  arcLen: number;
  totalLen: number;
}

function outline(w: number, h: number, radius: number): PerimeterMetrics {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const straightW = Math.max(0, w - 2 * r);
  const straightH = Math.max(0, h - 2 * r);
  const arcLen = 0.5 * Math.PI * r;
  const totalLen = 2 * straightW + 2 * straightH + 4 * arcLen;
  return { w, h, r, straightW, straightH, arcLen, totalLen };
}

function pointAt(m: PerimeterMetrics, dist: number): { x: number; y: number } {
  if (m.totalLen <= 0) return { x: 0, y: 0 };
  let d = ((dist % m.totalLen) + m.totalLen) % m.totalLen;

  // 1. Top edge (left -> right)
  if (d <= m.straightW) {
    return { x: m.r + d, y: 0 };
  }
  d -= m.straightW;

  // 2. Top-right corner
  if (d <= m.arcLen && m.r > 0) {
    const a = -Math.PI / 2 + (d / m.arcLen) * (Math.PI / 2);
    return {
      x: m.w - m.r + Math.cos(a) * m.r,
      y: m.r + Math.sin(a) * m.r,
    };
  }
  d -= m.arcLen;

  // 3. Right edge (top -> bottom)
  if (d <= m.straightH) {
    return { x: m.w, y: m.r + d };
  }
  d -= m.straightH;

  // 4. Bottom-right corner
  if (d <= m.arcLen && m.r > 0) {
    const a = (d / m.arcLen) * (Math.PI / 2);
    return {
      x: m.w - m.r + Math.cos(a) * m.r,
      y: m.h - m.r + Math.sin(a) * m.r,
    };
  }
  d -= m.arcLen;

  // 5. Bottom edge (right -> left)
  if (d <= m.straightW) {
    return { x: m.w - m.r - d, y: m.h };
  }
  d -= m.straightW;

  // 6. Bottom-left corner
  if (d <= m.arcLen && m.r > 0) {
    const a = Math.PI / 2 + (d / m.arcLen) * (Math.PI / 2);
    return {
      x: m.r + Math.cos(a) * m.r,
      y: m.h - m.r + Math.sin(a) * m.r,
    };
  }
  d -= m.arcLen;

  // 7. Left edge (bottom -> top)
  if (d <= m.straightH) {
    return { x: 0, y: m.h - m.r - d };
  }
  d -= m.straightH;

  // 8. Top-left corner
  if (m.r > 0) {
    const a = Math.PI + (d / m.arcLen) * (Math.PI / 2);
    return {
      x: m.r + Math.cos(a) * m.r,
      y: m.r + Math.sin(a) * m.r,
    };
  }
  return { x: 0, y: 0 };
}

function project(
  ctx: CanvasRenderingContext2D,
  m: PerimeterMetrics,
  startDist: number,
  endDist: number,
  segments = 28
) {
  ctx.beginPath();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = pointAt(m, startDist + (endDist - startDist) * t);
    const px = pt.x + BLEED;
    const py = pt.y + BLEED;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
}

export default function StarBorder({
  as: Component = "button",
  children,
  color = "#B7471F",
  trailColor = "#B7471F",
  backgroundColor = "#0c0c0f",
  borderColor = "rgba(183, 71, 31, 0.25)",
  textColor = "#fafafa",
  duration = 4,
  direction = "clockwise",
  stars = 1,
  trailLength = 0.35,
  thickness = 1.2,
  radius = 12,
  glow = 0.75,
  hover = "lap",
  sparkle = false,
  clickPulse = true,
  theme = "dark",
  block = false,
  className = "",
  innerClassName = "",
  onClick,
  href,
  target,
  rel,
  type,
  ariaLabel,
}: StarBorderProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = el.clientWidth;
    let height = el.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let metrics = outline(width, height, radius);

    let isVisible = true;
    let rafId: number | null = null;
    let phase = 0;
    let lastTime = performance.now();
    let lapBoostUntil = 0;
    let pulses: Array<{ start: number; origin: number }> = [];

    const syncSize = () => {
      width = Math.max(1, el.clientWidth);
      height = Math.max(1, el.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round((width + BLEED * 2) * dpr);
      const ch = Math.round((height + BLEED * 2) * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const computedRadius = parseFloat(getComputedStyle(el).borderRadius || "");
      const effectiveRadius = Number.isFinite(computedRadius) && computedRadius > 0
        ? Math.min(computedRadius, Math.min(width, height) / 2)
        : radius;
      metrics = outline(width, height, effectiveRadius);
    };

    const drawTrail = (
      headDist: number,
      lenDist: number,
      dirSign: number,
      alphaScale: number
    ) => {
      if (metrics.totalLen <= 0 || lenDist <= 0) return;
      const steps = 22;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let s = 0; s < steps; s++) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        const d0 = headDist - dirSign * lenDist * t0;
        const d1 = headDist - dirSign * lenDist * t1;
        const fade = Math.pow(1 - t0, 1.8) * alphaScale;

        project(ctx, metrics, d0, d1, 3);
        ctx.strokeStyle = trailColor;
        ctx.globalAlpha = fade;
        ctx.lineWidth = Math.max(0.5, thickness * (1 - t0 * 0.65));
        ctx.shadowColor = color;
        ctx.shadowBlur = glow * 14 * (1 - t0);
        ctx.stroke();
      }

      // Bright star head
      const head = pointAt(metrics, headDist);
      const hx = head.x + BLEED;
      const hy = head.y + BLEED;
      const headGrad = ctx.createRadialGradient(
        hx,
        hy,
        0,
        hx,
        hy,
        Math.max(4, thickness * 5.5 + glow * 8)
      );
      headGrad.addColorStop(0, theme === "dark" ? "#ffffff" : color);
      headGrad.addColorStop(0.28, color);
      headGrad.addColorStop(1, "rgba(183, 71, 31, 0)");

      ctx.globalAlpha = Math.min(1, 0.95 * alphaScale);
      ctx.shadowBlur = glow * 18;
      ctx.shadowColor = color;
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(3, thickness * 3.5 + glow * 6), 0, Math.PI * 2);
      ctx.fill();

      if (sparkle) {
        ctx.globalAlpha = 0.75 * alphaScale;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(hx - 4, hy);
        ctx.lineTo(hx + 4, hy);
        ctx.moveTo(hx, hy - 4);
        ctx.lineTo(hx, hy + 4);
        ctx.stroke();
      }
    };

    const renderFrame = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const dirSign = direction === "counterclockwise" ? -1 : 1;
      const isLapBoost = now < lapBoostUntil;
      const activeDuration = isLapBoost ? 0.9 : Math.max(0.4, duration);

      if (!prefersReducedMotion) {
        phase = (phase + (dt / activeDuration) * dirSign) % 1;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width + BLEED * 2, height + BLEED * 2);
      ctx.globalCompositeOperation = "lighter";

      const count = Math.max(1, stars);
      const trailDist = metrics.totalLen * Math.max(0.05, Math.min(0.95, trailLength));

      for (let i = 0; i < count; i++) {
        const starPhase = (phase + i / count) % 1;
        const headDist = starPhase * metrics.totalLen;
        drawTrail(headDist, trailDist, dirSign, isLapBoost ? 1.0 : 0.9);
      }

      // Dual-direction shockwave pulse on click
      if (pulses.length > 0 && !prefersReducedMotion) {
        const nextPulses: typeof pulses = [];
        for (const p of pulses) {
          const age = (now - p.start) / 680;
          if (age < 1) {
            nextPulses.push(p);
            const spread = age * (metrics.totalLen * 0.55);
            const alpha = (1 - age) * 0.95;
            drawTrail(p.origin + spread, trailDist * 0.6, 1, alpha);
            drawTrail(p.origin - spread, trailDist * 0.6, -1, alpha);
          }
        }
        pulses = nextPulses;
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const triggerLap = () => {
      if (hover === "lap" && !prefersReducedMotion) {
        lapBoostUntil = performance.now() + 900;
      }
    };

    const triggerPulse = () => {
      if (clickPulse && !prefersReducedMotion) {
        pulses.push({
          start: performance.now(),
          origin: ((phase % 1) + 1) % 1 * metrics.totalLen,
        });
      }
    };

    const ro = new ResizeObserver(() => {
      syncSize();
    });
    ro.observe(el);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(el);

    el.addEventListener("pointerenter", triggerLap);
    el.addEventListener("focus", triggerLap);
    el.addEventListener("pointerdown", triggerPulse);

    syncSize();
    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerenter", triggerLap);
      el.removeEventListener("focus", triggerLap);
      el.removeEventListener("pointerdown", triggerPulse);
    };
  }, [
    clickPulse,
    color,
    direction,
    duration,
    glow,
    hover,
    radius,
    sparkle,
    stars,
    theme,
    thickness,
    trailColor,
    trailLength,
  ]);

  const styleVars = {
    "--sb-bg": backgroundColor,
    "--sb-border": borderColor,
    "--sb-text": textColor,
    "--sb-radius": `${radius}px`,
  } as React.CSSProperties;

  const extraProps: Record<string, unknown> = {};
  if (Component === "button") {
    extraProps.type = type ?? "button";
  }
  if (href !== undefined) {
    extraProps.href = href;
  }
  if (target !== undefined) {
    extraProps.target = target;
  }
  if (rel !== undefined) {
    extraProps.rel = rel;
  }
  if (ariaLabel !== undefined) {
    extraProps["aria-label"] = ariaLabel;
  }

  return (
    <Component
      ref={rootRef}
      onClick={onClick}
      data-block={block ? "true" : "false"}
      style={styleVars}
      className={`star-border ${className}`}
      {...extraProps}
    >
      <canvas ref={canvasRef} className="star-border__light" aria-hidden="true" />
      <span className={`star-border__inner ${innerClassName}`}>{children}</span>
    </Component>
  );
}
