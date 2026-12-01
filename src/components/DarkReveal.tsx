"use client";

import React, { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type DarkRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  threshold?: number;
  blurAmount?: number;
  distance?: number;
  duration?: number;
  root?: RefObject<Element | null>;
};

function DarkReveal({
  children,
  className,
  delay = 0,
  threshold = 0.22,
  blurAmount = 10,
  distance = 48,
  duration = 0.82,
  root,
}: DarkRevealProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [started, setStarted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [effectiveThreshold, setEffectiveThreshold] = useState(threshold);
  const revealRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = revealRef.current;
    if (!element) return;

    const updateThreshold = () => {
      const scrollRoot = root?.current;
      const viewportHeight = scrollRoot?.clientHeight || window.innerHeight;
      const elementHeight = element.getBoundingClientRect().height;
      const viewportRatio = elementHeight > 0 ? Math.min(1, viewportHeight / elementHeight) : 1;
      const nextThreshold = Math.max(0.01, Math.min(1, threshold) * viewportRatio);
      setEffectiveThreshold((current) =>
        Math.abs(current - nextThreshold) > 0.005 ? nextThreshold : current
      );
    };

    updateThreshold();
    const resizeObserver = new ResizeObserver(updateThreshold);
    resizeObserver.observe(element);
    if (root?.current) resizeObserver.observe(root.current);
    window.addEventListener("resize", updateThreshold);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateThreshold);
    };
  }, [root, threshold]);

  return (
    <motion.div
      ref={revealRef}
      className={className}
      initial={{
        opacity: 0,
        y: reduceMotion ? 0 : distance,
        scale: reduceMotion ? 1 : 0.97,
        filter: reduceMotion ? "blur(0px)" : `blur(${blurAmount}px)`,
      }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      onViewportEnter={() => setStarted(true)}
      viewport={{ once: true, amount: effectiveThreshold, root }}
      transition={{
        duration: reduceMotion ? 0.3 : duration,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => {
        setRevealed(true);
        if (revealRef.current) {
          revealRef.current.style.filter = "none";
          revealRef.current.style.transform = "none";
          revealRef.current.style.willChange = "auto";
        }
      }}
      style={{
        filter: revealed ? "none" : undefined,
        transform: revealed ? "none" : undefined,
        willChange: started && !revealed ? "transform, opacity, filter" : "auto",
        pointerEvents: revealed ? "auto" : "none",
      }}
    >
      {children}
    </motion.div>
  );
}

export function DarkRevealSection(props: DarkRevealProps) {
  return <DarkReveal {...props} />;
}

export function DarkRevealItem(props: DarkRevealProps) {
  return <DarkReveal {...props} />;
}
