"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import "./HoldButton.css";

export interface HoldButtonProps {
  children: React.ReactNode;
  onHold?: () => void;
  holdTime?: number;
  releaseTime?: number;
  resetAfter?: number;
  fillDirection?: "right" | "up";
  waveAmplitude?: number;
  fillColor?: string;
  backgroundColor?: string;
  idleTextColor?: string;
  filledTextColor?: string;
  doneLabel?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
}

export default function HoldButton({
  children,
  onHold,
  holdTime = 1500,
  releaseTime = 200,
  resetAfter = 1200,
  fillDirection = "right",
  waveAmplitude = 6,
  fillColor = "#B7471F",
  backgroundColor = "#18181b",
  idleTextColor = "#f5f5f5",
  filledTextColor = "#ffffff",
  doneLabel = "Confirmed",
  ariaLabel,
  className = "",
  disabled = false,
}: HoldButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const progressRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const isDoneRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const keyDownActiveRef = useRef<boolean>(false);

  const [isHolding, setIsHolding] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [srStatus, setSrStatus] = useState("");

  const setProgress = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    progressRef.current = clamped;
    if (buttonRef.current) {
      buttonRef.current.style.setProperty("--hb-p", clamped.toFixed(4));
    }
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearResetTimer = useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  const completeHold = useCallback(() => {
    stopRaf();
    isHoldingRef.current = false;
    isDoneRef.current = true;
    activePointerIdRef.current = null;
    keyDownActiveRef.current = false;
    setProgress(1);
    setIsHolding(false);
    setIsDone(true);
    setSrStatus(typeof doneLabel === "string" ? doneLabel : "Confirmed");
    onHold?.();

    clearResetTimer();
    resetTimerRef.current = window.setTimeout(() => {
      isDoneRef.current = false;
      setIsDone(false);
      setProgress(0);
      setSrStatus("");
    }, resetAfter);
  }, [clearResetTimer, doneLabel, onHold, resetAfter, setProgress, stopRaf]);

  const easeBack = useCallback(() => {
    stopRaf();
    const startVal = progressRef.current;
    if (startVal <= 0) {
      setProgress(0);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || releaseTime <= 0) {
      setProgress(0);
      return;
    }

    const duration = Math.max(40, releaseTime * startVal);
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out back to 0
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(startVal * (1 - eased));
      if (t < 1 && !isHoldingRef.current) {
        rafRef.current = requestAnimationFrame(step);
      } else if (!isHoldingRef.current) {
        setProgress(0);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [releaseTime, setProgress, stopRaf]);

  const cancelHold = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    activePointerIdRef.current = null;
    keyDownActiveRef.current = false;
    setIsHolding(false);
    setSrStatus("Hold cancelled");
    easeBack();
  }, [easeBack]);

  const startHold = useCallback(() => {
    if (disabled || isDoneRef.current || isHoldingRef.current) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || holdTime <= 0) {
      completeHold();
      return;
    }

    stopRaf();
    isHoldingRef.current = true;
    setIsHolding(true);
    setSrStatus("Holding to confirm");

    const startVal = progressRef.current;
    const startTime = performance.now() - startVal * holdTime;

    const tick = (now: number) => {
      if (!isHoldingRef.current) return;
      const elapsed = now - startTime;
      const next = Math.min(1, elapsed / holdTime);
      setProgress(next);

      if (next >= 1) {
        completeHold();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [completeHold, disabled, holdTime, setProgress, stopRaf]);

  // Cancel on window blur, tab switch, or Escape key
  useEffect(() => {
    const handleBlurOrHide = () => {
      if (document.hidden || document.visibilityState === "hidden") {
        cancelHold();
      }
    };
    const handleWindowBlur = () => cancelHold();
    const handleKeyDownWindow = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cancelHold();
      }
    };

    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("visibilitychange", handleBlurOrHide);
    window.addEventListener("keydown", handleKeyDownWindow);

    return () => {
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("visibilitychange", handleBlurOrHide);
      window.removeEventListener("keydown", handleKeyDownWindow);
      stopRaf();
      clearResetTimer();
    };
  }, [cancelHold, clearResetTimer, stopRaf]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    startHold();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isHoldingRef.current || activePointerIdRef.current !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pad = 10;
    const outside =
      e.clientX < rect.left - pad ||
      e.clientX > rect.right + pad ||
      e.clientY < rect.top - pad ||
      e.clientY > rect.bottom + pad;
    if (outside) {
      cancelHold();
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointerIdRef.current === e.pointerId) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      cancelHold();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat && !keyDownActiveRef.current) {
        keyDownActiveRef.current = true;
        startHold();
      }
    } else if (e.key === "Escape") {
      cancelHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (keyDownActiveRef.current) {
        keyDownActiveRef.current = false;
        cancelHold();
      }
    }
  };

  const amp = Math.max(0, Math.min(12, waveAmplitude));
  const wavePathRight = `M0,0 Q${amp},15 0,30 T0,60 T0,90 T0,120 L0,120 Z`;
  const wavePathUp = `M0,24 Q15,${24 - amp} 30,24 T60,24 T90,24 T120,24 L120,24 L0,24 Z`;

  const activeContent = isDone ? (
    <span key="done" className="hb-label-swap">
      {doneLabel}
    </span>
  ) : (
    <span key="idle" className="hb-label-swap">
      {children}
    </span>
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={isHolding || isDone}
      data-holding={isHolding ? "true" : "false"}
      data-done={isDone ? "true" : "false"}
      data-direction={fillDirection}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      style={
        {
          "--hb-fill": fillColor,
          "--hb-bg": backgroundColor,
          "--hb-idle-text": idleTextColor,
          "--hb-done-text": filledTextColor,
        } as React.CSSProperties
      }
      className={`hb-btn ${className}`}
    >
      {/* Liquid fill + animated SVG wave crest */}
      <span className="hb-fill" aria-hidden="true">
        {amp > 0 && (
          <svg
            className="hb-wave"
            viewBox={fillDirection === "up" ? "0 0 120 24" : "0 0 24 120"}
            preserveAspectRatio="none"
          >
            <path
              d={fillDirection === "up" ? wavePathUp : wavePathRight}
              fill="currentColor"
            />
          </svg>
        )}
      </span>

      {/* Base idle label */}
      <span className="hb-label-base">{activeContent}</span>

      {/* Contrast-clipped white label */}
      <span className="hb-label-fill" aria-hidden="true">
        {activeContent}
      </span>

      {/* Screen-reader live announcement */}
      <span className="hb-sr-only" aria-live="polite">
        {srStatus}
      </span>
    </button>
  );
}
