"use client";

import React, { memo, useState } from "react";
import Link from "next/link";
import StarBorder from "@/components/StarBorder";
import {
  motion,
  MotionValue,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import RightHeroBento from "./RightHeroBento";
import CoreTechBento from "./CoreTechBento";
import SelectedProjects from "./SelectedProjects";

interface OverlayProps {
  scrollYProgress: MotionValue<number>;
}

function Overlay({ scrollYProgress }: OverlayProps) {
  // Section 1: 0% scroll (Range: 0.00 -> 0.22) - Hero with background SOFTWARE ENGINEER (face cutout mask)
  const opacity1 = useTransform(scrollYProgress, [0, 0.08, 0.18, 0.24], [1, 1, 0.4, 0]);
  const titleX1 = useTransform(scrollYProgress, [0, 0.24], ["0vw", "24vw"]);

  // Scroll-velocity-driven kinetic marquee (slow ambient base, surges on scroll up, smooth decay + skew)
  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 320 });
  const marqueePercent = useMotionValue(0);
  const marqueeSkew = useTransform(smoothVelocity, [-1.2, 0, 1.2], [-8, 0, 8]);
  const marqueeX = useTransform(marqueePercent, (v) => `${v}%`);

  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    const baseSpeed = 0.55; // Slow ambient base speed (~90s loop)
    const v = smoothVelocity.get();
    const boost = v < 0 ? Math.abs(v) * 45 : Math.abs(v) * 20;
    let next = marqueePercent.get() - (baseSpeed + boost) * dt;
    if (next <= -50) next += 50;
    marqueePercent.set(next);
  });

  // Section 2: 30% scroll (Range: 0.20 -> 0.48) - "I am Tejaswi Sen" with cinematic sand smoke transition
  const opacity2 = useTransform(scrollYProgress, [0.20, 0.28, 0.40, 0.48], [0, 1, 1, 0]);
  const y2 = useTransform(scrollYProgress, [0.20, 0.28, 0.40, 0.48], [60, 0, 0, -60]);
  const x2 = useTransform(scrollYProgress, [0.20, 0.28, 0.40, 0.48], [-40, 0, 0, 30]);
  const scale2 = useTransform(scrollYProgress, [0.20, 0.28, 0.40, 0.48], [0.94, 1, 1, 1.06]);

  // Section 3: 03 // SELECTED PROJECTS - 3-Column Luxury Layout (Range: 0.46 -> 0.90)
  const opacity3 = useTransform(scrollYProgress, [0.46, 0.53, 0.84, 0.92], [0, 1, 1, 0]);
  const y3 = useTransform(scrollYProgress, [0.46, 0.53, 0.84, 0.92], [40, 0, 0, -40]);

  // Only enable pointer-events on the currently visible overlay section using React state + CSS classes
  const [activeSection, setActiveSection] = useState<1 | 2 | 3>(1);
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextSection: 1 | 2 | 3 =
      latest >= 0.47 ? 3 : latest >= 0.21 ? 2 : 1;
    setActiveSection((prev) => (prev === nextSection ? prev : nextSection));
  });

  // Section 4: 90% scroll - Outro Bridge cue to full archive

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex h-full w-full flex-col justify-between p-4 sm:p-8 md:p-12 overflow-hidden">
      {/* SECTION 1: 0% Scroll - Hero with Joined SOFTWARE ENGINEER in Background (Clean face, no text over face) */}
      <motion.div
        style={{ opacity: opacity1 }}
        className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden"
      >
        {/* JOINED "SOFTWARE ENGINEER" IN BACKGROUND WITH WIDE SMOOTH FEATHERED FADE (ZERO TEXT ON FACE) */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center z-0 pointer-events-none select-none px-4 sm:px-8"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse min(46vw, 480px) min(62vh, 500px) at 48% 48%, transparent 44%, rgba(0,0,0,0.08) 62%, rgba(0,0,0,0.65) 84%, black 100%)",
            maskImage:
              "radial-gradient(ellipse min(46vw, 480px) min(62vh, 500px) at 48% 48%, transparent 44%, rgba(0,0,0,0.08) 62%, rgba(0,0,0,0.65) 84%, black 100%)",
          }}
        >
          <motion.div
            style={{ x: titleX1 }}
            className="w-full max-w-[95vw] flex items-center justify-between gap-4 sm:gap-8"
          >
            <span
              className="neon-orange-outline text-[clamp(2.2rem,8.4vw,8.2rem)] font-medium tracking-[-0.02em] whitespace-nowrap leading-none inline-block origin-center"
              style={{ transform: "scaleY(1.25)" }}
            >
              SOFTWARE
            </span>
            <span
              className="neon-orange-outline text-[clamp(2.2rem,8.4vw,8.2rem)] font-medium tracking-[-0.02em] whitespace-nowrap leading-none inline-block origin-center"
              style={{ transform: "scaleY(1.25)" }}
            >
              ENGINEER
            </span>
          </motion.div>
          <div className="mt-4 sm:mt-6 w-full max-w-[95vw] overflow-hidden">
            <motion.div
              style={{ x: marqueeX, skewX: marqueeSkew }}
              className="w-max flex items-center gap-6 sm:gap-10 will-change-transform"
            >
              {[0, 1].map((loopIdx) => (
                <div key={loopIdx} className="flex items-center gap-6 sm:gap-10 shrink-0">
                  {[
                    "BUILDING SCALABLE SYSTEMS",
                    "•",
                    "CREATIVE DEVELOPER",
                    "•",
                    "VIDEO EDITOR",
                    "•",
                    "INTERACTIVE EXPERIENCES",
                    "•",
                  ].map((item, idx) => (
                    <span
                      key={`${loopIdx}-${idx}`}
                      className="text-[10px] sm:text-sm md:text-base lg:text-[20px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-amber-100/60 whitespace-nowrap drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* BOTTOM CONTENT: Only the clean scroll prompt (Creative Developer title removed as requested) */}
        <div className="absolute inset-x-0 bottom-8 sm:bottom-12 flex flex-col items-center justify-center text-center px-4 z-20">
          <div className="flex flex-col items-center gap-1.5 text-neutral-400 animate-bounce">
            <span className="text-[10px] sm:text-xs uppercase tracking-widest font-mono text-neutral-400">
              Scroll to scrub
            </span>
            <ArrowDown className="h-3.5 w-3.5 text-neutral-400" />
          </div>
        </div>
      </motion.div>

      {/* SECTION 2 LEFT: 30% Scroll - "I am Tejaswi Sen" (CLEAR OF FACE) */}
      <motion.div
        style={{
          opacity: opacity2,
          y: y2,
          x: x2,
          scale: scale2,
        }}
        className={`absolute top-[10%] sm:top-[12%] md:top-[14%] left-4 sm:left-8 md:left-12 lg:left-16 flex flex-col justify-start max-w-[88vw] sm:max-w-[420px] lg:max-w-[460px] ${
          activeSection === 2 ? "pointer-events-auto z-30" : "pointer-events-none z-10"
        }`}
      >
        {/* Sand Smoke atmospheric backdrop aura on the left */}
        <div className="pointer-events-none absolute -inset-6 bg-radial-sand-smoke rounded-3xl opacity-60 blur-xl" />

        <div className="relative z-10">
          {/* Big Headline: I am Tejaswi in one line (Sen removed as requested) */}
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] font-black tracking-tight leading-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)] whitespace-nowrap">
            <span className="text-white">I am </span>
            <span className="bg-gradient-to-r from-[#ff6a00] via-[#ff8800] to-[#ffa500] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,106,0,0.6)]">
              Tejaswi
            </span>
          </h2>

          {/* Bio Text */}
          <p className="mt-3 text-xs sm:text-sm md:text-base text-neutral-200 leading-relaxed font-normal max-w-[380px] sm:max-w-[440px]">
            I&apos;m <strong className="font-semibold text-white">Tejaswi</strong>, a developer focused on building applications, designing APIs, integrating modern technologies, and creating reliable solutions. I turn ideas into functional products through clean code and practical problem-solving.
          </p>

          {/* Two Buttons with StarBorder Perimeter Light */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {/* Primary Button -> Opens Projects Portal */}
            <StarBorder
              as="button"
              type="button"
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("open-door-portal", { detail: { id: "projects" } })
                );
              }}
              color="#B7471F"
              trailColor="#B7471F"
              backgroundColor="#0c0c0f"
              borderColor="rgba(183, 71, 31, 0.25)"
              textColor="#fafafa"
              duration={4}
              direction="clockwise"
              stars={1}
              trailLength={0.35}
              thickness={1.2}
              radius={12}
              glow={0.75}
              hover="lap"
              sparkle={false}
              clickPulse={true}
              theme="dark"
              className="group font-bold text-xs sm:text-sm px-5 py-2.5 hover:scale-105 active:scale-95 cursor-pointer"
              innerClassName="inline-flex items-center gap-2"
            >
              <span>Explore My Work</span>
              <ArrowRight className="h-4 w-4 text-[#E86A33] transition-transform group-hover:translate-x-1" />
            </StarBorder>

            {/* Secondary Button -> Contact Page */}
            <StarBorder
              as={Link}
              href="/contact"
              color="#B7471F"
              trailColor="#B7471F"
              backgroundColor="#0c0c0f"
              borderColor="rgba(183, 71, 31, 0.25)"
              textColor="#fafafa"
              duration={4}
              direction="clockwise"
              stars={1}
              trailLength={0.35}
              thickness={1.2}
              radius={12}
              glow={0.75}
              hover="lap"
              sparkle={false}
              clickPulse={true}
              theme="dark"
              className="font-medium text-xs sm:text-sm px-5 py-2.5 hover:scale-105 active:scale-95 cursor-pointer"
              innerClassName="inline-flex items-center gap-2"
            >
              <span>Get In Touch</span>
              <ArrowUpRight className="h-4 w-4 text-[#E86A33]" />
            </StarBorder>
          </div>

          {/* My Core Tech Stack Bento Grid (Moved to Left Side Under Buttons as Requested) */}
          <div className="mt-4">
            <CoreTechBento />
          </div>
        </div>
      </motion.div>

      {/* SECTION 2 RIGHT: 3D Wireframe Particle Network + Glassmorphic Bento Cards + Live Pill Badge */}
      <motion.div
        style={{
          opacity: opacity2,
          y: y2,
          scale: scale2,
        }}
        className={`absolute top-[8%] sm:top-[10%] md:top-[12%] right-2 sm:right-6 md:right-10 lg:right-14 flex flex-col items-end scale-[0.80] sm:scale-90 md:scale-100 origin-top-right ${
          activeSection === 2 ? "pointer-events-auto z-30" : "pointer-events-none z-10"
        }`}
      >
        <RightHeroBento />
      </motion.div>

      {/* SECTION 3: 03 // SELECTED PROJECTS (3-Column Luxury Wallet Stack framing fixed portrait) */}
      <motion.div
        style={{ opacity: opacity3, y: y3 }}
        className={`absolute inset-0 flex items-center justify-center ${
          activeSection === 3 ? "pointer-events-auto z-30" : "pointer-events-none z-10"
        }`}
      >
        <SelectedProjects scrollYProgress={scrollYProgress} />
      </motion.div>

    </div>
  );
}

export default memo(Overlay);
