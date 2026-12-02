"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

export type DoorTransitionPhase =
  | "idle"
  | "entering"
  | "threshold"
  | "void"
  | "revealing"
  | "inside"
  | "exit-void"
  | "returning";

// Keep these timings together so the complete door sequence is easy to tune.
export const DOOR_TRANSITION_TIMING = {
  enterZoom: 850,
  threshold: 650,
  veilFade: 300,
  blackHold: 180,
  contentReveal: 550,
  revealStagger: 0.07,
  exitVeil: 300,
  exitHold: 180,
  returnZoom: 650,
  reducedFade: 220,
} as const;

export function useDoorTransition() {
  const [phase, setPhase] = useState<DoorTransitionPhase>("idle");
  const phaseRef = useRef<DoorTransitionPhase>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const updatePhase = useCallback((nextPhase: DoorTransitionPhase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const enter = useCallback((onBlack: () => void) => {
    if (phaseRef.current !== "idle" && phaseRef.current !== "returning") return false;
    clearTimer();
    updatePhase("entering");
    // Start the veil as the camera crosses the doorway, before the zoom finishes.
    const zoomDuration = reducedMotion ? DOOR_TRANSITION_TIMING.reducedFade : DOOR_TRANSITION_TIMING.threshold;
    timerRef.current = setTimeout(() => {
      updatePhase("threshold");
      timerRef.current = setTimeout(() => {
        onBlack();
        updatePhase("void");
        timerRef.current = setTimeout(() => {
          updatePhase("revealing");
          timerRef.current = setTimeout(() => {
            updatePhase("inside");
            timerRef.current = null;
          }, reducedMotion ? DOOR_TRANSITION_TIMING.reducedFade : DOOR_TRANSITION_TIMING.contentReveal);
        }, reducedMotion ? 80 : DOOR_TRANSITION_TIMING.blackHold);
      }, reducedMotion ? DOOR_TRANSITION_TIMING.reducedFade : DOOR_TRANSITION_TIMING.veilFade);
    }, zoomDuration);
    return true;
  }, [clearTimer, reducedMotion, updatePhase]);

  const exit = useCallback((onReturnStart: () => void, onComplete: () => void) => {
    if (phaseRef.current !== "inside" && phaseRef.current !== "revealing") return false;
    clearTimer();
    updatePhase("exit-void");
    timerRef.current = setTimeout(() => {
      onReturnStart();
      updatePhase("returning");
      timerRef.current = setTimeout(() => {
        onComplete();
        updatePhase("idle");
        timerRef.current = null;
      }, reducedMotion ? DOOR_TRANSITION_TIMING.reducedFade : 450);
    }, reducedMotion ? DOOR_TRANSITION_TIMING.reducedFade : 320);
    return true;
  }, [clearTimer, reducedMotion, updatePhase]);

  useEffect(() => clearTimer, [clearTimer]);

  return { phase, enter, exit, reducedMotion };
}
