"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { setFrameLoopEnabled, subscribeToFrame } from "@/lib/animationFrame";

/** One Lenis instance, driven by one RAF shared by the page's smooth scroll. */
export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  useEffect(() => {
    const syncFrameVisibility = () => setFrameLoopEnabled(!document.hidden);
    syncFrameVisibility();
    document.addEventListener("visibilitychange", syncFrameVisibility);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => document.removeEventListener("visibilitychange", syncFrameVisibility);
    }

    const lenis = new Lenis({
      lerp: 0.08,
      autoRaf: false,
      smoothWheel: true,
      anchors: true,
      prevent: (node) =>
        document.body.classList.contains("door-open") ||
        node.closest("[data-lenis-prevent]") !== null,
    });

    let unsubscribeLenisFrame: (() => void) | null = null;
    const stopLenisFrameWhenIdle = () => {
      if (lenis.isScrolling !== false || !unsubscribeLenisFrame) return;
      unsubscribeLenisFrame();
      unsubscribeLenisFrame = null;
    };
    const ensureLenisFrame = () => {
      if (document.body.classList.contains("door-open") || unsubscribeLenisFrame) return;
      unsubscribeLenisFrame = subscribeToFrame((time) => {
        lenis.raf(time);
        stopLenisFrameWhenIdle();
      });
    };
    const unsubscribeVirtualScroll = lenis.on("virtual-scroll", ensureLenisFrame);
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('a[href^="#"]')) ensureLenisFrame();
    };
    document.addEventListener("click", handleAnchorClick);

    const doorStateObserver = new MutationObserver(() => {
      if (document.body.classList.contains("door-open")) {
        lenis.stop();
        unsubscribeLenisFrame?.();
        unsubscribeLenisFrame = null;
      } else {
        lenis.start();
        lenis.resize();
      }
    });
    doorStateObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lenis.resize();
        if (lenis.isScrolling !== false) ensureLenisFrame();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("visibilitychange", syncFrameVisibility);
      document.removeEventListener("click", handleAnchorClick);
      unsubscribeVirtualScroll();
      doorStateObserver.disconnect();
      unsubscribeLenisFrame?.();
      lenis.destroy();
    };
  }, []);

  return children;
}
