"use client";

import { useRef, memo, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// Pure fiery golden-orange sparks & bokeh embers (no flames) for Magic happens behind the doors
const fullSparkParticles: Array<[number, number, number, number, number, number, "spark" | "pinpoint" | "bokeh"]> = [
  // Left edge sparks curving inward & rising all the way past the title
  [1, 2.8, 4.8, 95, 28, 0.98, "spark"],
  [2, 2.0, 4.1, 70, 22, 0.96, "pinpoint"],
  [3, 3.2, 5.6, 125, 32, 0.94, "spark"],
  [4, 2.0, 4.5, 85, 24, 0.96, "pinpoint"],
  [5, 2.8, 6.2, 145, 26, 0.9, "spark"],
  [6, 1.8, 3.9, 60, 20, 0.95, "pinpoint"],
  [7, 3.0, 5.4, 110, 30, 0.92, "spark"],
  [8, 2.2, 4.9, 90, 22, 0.9, "pinpoint"],
  [2, 2.6, 6.0, 130, 28, 0.88, "spark"],
  [4, 1.8, 4.3, 75, 18, 0.92, "pinpoint"],
  [6, 2.8, 5.2, 105, 26, 0.9, "spark"],
  [1, 1.8, 4.0, 65, 20, 0.94, "pinpoint"],
  [3, 2.4, 5.8, 120, 24, 0.88, "spark"],
  [5, 2.0, 4.6, 80, 20, 0.9, "pinpoint"],
  [7, 2.6, 5.5, 115, 28, 0.85, "spark"],
  [9, 1.8, 4.7, 95, 22, 0.82, "pinpoint"],
  [12, 2.4, 5.3, 80, 20, 0.84, "spark"],
  [15, 1.8, 4.9, 65, 18, 0.8, "pinpoint"],
  [18, 2.2, 5.7, 70, 22, 0.76, "spark"],
  // Left bokeh orbs
  [2, 24, 9.8, 68, 0, 0.42, "bokeh"],
  [6, 34, 12.2, 84, 0, 0.3, "bokeh"],
  [4, 16, 8.6, 52, 0, 0.46, "bokeh"],
  [9, 26, 11.4, 76, 0, 0.26, "bokeh"],
  [1, 28, 10.6, 60, 0, 0.36, "bokeh"],

  // Right edge sparks curving inward & rising all the way past the title
  [99, 2.8, 4.7, -95, -28, 0.98, "spark"],
  [98, 2.0, 4.2, -70, -22, 0.96, "pinpoint"],
  [97, 3.2, 5.5, -125, -32, 0.94, "spark"],
  [96, 2.0, 4.4, -85, -24, 0.96, "pinpoint"],
  [95, 2.8, 6.1, -145, -26, 0.9, "spark"],
  [94, 1.8, 4.0, -60, -20, 0.95, "pinpoint"],
  [93, 3.0, 5.3, -110, -30, 0.92, "spark"],
  [92, 2.2, 4.8, -90, -22, 0.9, "pinpoint"],
  [98, 2.6, 5.9, -130, -28, 0.88, "spark"],
  [96, 1.8, 4.4, -75, -18, 0.92, "pinpoint"],
  [94, 2.8, 5.1, -105, -26, 0.9, "spark"],
  [99, 1.8, 4.1, -65, -20, 0.94, "pinpoint"],
  [97, 2.4, 5.7, -120, -24, 0.88, "spark"],
  [95, 2.0, 4.5, -80, -20, 0.9, "pinpoint"],
  [93, 2.6, 5.6, -115, -28, 0.85, "spark"],
  [91, 1.8, 4.8, -95, -22, 0.82, "pinpoint"],
  [88, 2.4, 5.4, -80, -20, 0.84, "spark"],
  [85, 1.8, 5.0, -65, -18, 0.8, "pinpoint"],
  [82, 2.2, 5.8, -70, -22, 0.76, "spark"],
  // Right bokeh orbs
  [98, 24, 10.0, -68, 0, 0.42, "bokeh"],
  [94, 34, 12.4, -84, 0, 0.3, "bokeh"],
  [96, 16, 8.8, -52, 0, 0.46, "bokeh"],
  [91, 26, 11.2, -76, 0, 0.26, "bokeh"],
  [99, 28, 10.4, -60, 0, 0.36, "bokeh"],

  // Subtle sparks rising through the middle up to "Magic happens behind the doors"
  [28, 1.8, 6.8, 22, 12, 0.55, "pinpoint"],
  [40, 2.0, 7.4, -18, -10, 0.5, "pinpoint"],
  [52, 2.0, 7.2, 16, 10, 0.48, "pinpoint"],
  [64, 1.8, 7.0, -20, -12, 0.52, "pinpoint"],
  [74, 2.0, 6.6, -24, -14, 0.58, "pinpoint"],
];

// Clean, visible sparks strictly on far outer edges (never over images or cards)
const ambientSparkParticles: Array<[number, number, number, number, number, number, "spark" | "pinpoint" | "bokeh"]> = [
  // Far-left outer margin (1% - 6%)
  [1.5, 2.6, 5.8, 18, 16, 0.9, "spark"],
  [3.0, 2.0, 4.9, 14, 12, 0.88, "pinpoint"],
  [4.5, 2.8, 6.4, 20, 18, 0.84, "spark"],
  [6.0, 1.8, 4.6, 12, 10, 0.82, "pinpoint"],
  [2.5, 20, 11.0, 16, 0, 0.32, "bokeh"],
  [5.0, 15, 9.5, 14, 0, 0.34, "bokeh"],

  // Far-right outer margin (94% - 98.5%)
  [98.5, 2.8, 5.6, -18, -16, 0.92, "spark"],
  [97.0, 2.0, 4.8, -14, -12, 0.9, "pinpoint"],
  [95.5, 2.8, 6.2, -20, -18, 0.86, "spark"],
  [94.0, 1.8, 4.7, -12, -10, 0.85, "pinpoint"],
  [97.5, 22, 11.2, -16, 0, 0.34, "bokeh"],
  [95.0, 16, 9.6, -14, 0, 0.36, "bokeh"],
];

function MagicalFoliage({
  variant = "full",
  zIndex,
}: {
  variant?: "full" | "ambient";
  zIndex?: number;
}) {
  const foliageRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(foliageRef, { amount: 0.01 });
  const reduceMotion = Boolean(useReducedMotion());
  const isHomepage = variant === "full";
  const list = isHomepage ? fullSparkParticles : ambientSparkParticles;
  const isActive = (!isHomepage || isInView) && !reduceMotion;

  return (
    <div
      ref={foliageRef}
      aria-hidden="true"
      className={`magical-foliage${isActive ? " is-active" : ""}${reduceMotion ? " is-reduced" : ""}`}
      style={
        isHomepage
          ? { position: "absolute", top: 0, left: 0, right: 0, height: "100vh", zIndex: zIndex ?? 20, background: "none" }
          : { position: "fixed", inset: 0, zIndex: zIndex ?? 20, background: "none" }
      }
    >
      {!reduceMotion && (
        <div className="magical-foliage__particles">
          {list.map(([x, size, duration, drift, angle, opacity, kind], index) => (
            <span
              key={index}
              className={
                kind === "bokeh"
                  ? "ember-bokeh"
                  : kind === "pinpoint"
                  ? "ember-pinpoint"
                  : "ember-spark"
              }
              style={{
                "--particle-x": `${x}%`,
                "--particle-size": `${size}px`,
                "--particle-duration": `${duration}s`,
                "--particle-delay": `${-(index * 0.53)}s`,
                "--particle-drift": `${drift}px`,
                "--particle-angle": `${angle}deg`,
                "--particle-opacity": opacity,
              } as CSSProperties}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(MagicalFoliage);
