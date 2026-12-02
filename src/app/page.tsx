"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import ScrollyCanvas from "@/components/ScrollyCanvas";
import DoorsPortal from "@/components/DoorsPortal";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";
import Footer from "@/components/Footer";
import { asset } from "@/lib/assetPath";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full bg-black text-white">
      {/* Floating navigation dock */}
      <Navbar />

      {/* 500vh Sticky Scrollytelling Canvas + Parallax Overlay */}
      <ScrollyCanvas totalFrames={102} framePathPrefix={asset("/images/sequence/frame_")} />

      {/* "Magic happens behind the doors" - 3D Interactive Doors Portal */}
      <DoorsPortal />

      {/* Sticky Stacked Engineering Highlights */}
      <section className="relative z-20 mx-auto w-full max-w-5xl px-4 sm:px-8 pt-10 pb-16">
        <div className="mb-10 flex items-center gap-3">
          <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-amber-300">
            How I Build
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-amber-500/30 via-white/10 to-transparent" />
        </div>
        <ScrollStack
          theme="dark"
          stackPosition="15%"
          itemDistance={100}
          itemStackDistance={24}
          itemScale={0.05}
          baseScale={0.8}
          dimAmount={0.2}
          holdDistance={200}
          useWindowScroll={true}
          smoothScroll={true}
          snap={false}
        >
          <ScrollStackItem>
            <div className="flex h-full flex-col justify-between gap-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">01 // Backend &amp; APIs</span>
                <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 font-mono text-[10px] text-amber-300">Node.js · Express · MongoDB</span>
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Production Systems &amp; Data Architecture</h3>
                <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-300">
                  Designing clean REST APIs, role-based access control, and scalable MongoDB schemas built for real-world HRMS, hotel operations, and SaaS workflows.
                </p>
              </div>
            </div>
          </ScrollStackItem>
          <ScrollStackItem>
            <div className="flex h-full flex-col justify-between gap-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">02 // Full-Stack Interfaces</span>
                <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 font-mono text-[10px] text-amber-300">Next.js · React · Tailwind</span>
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">High-Craft Interactive Frontends</h3>
                <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-300">
                  Turning complex dashboards and creative concepts into responsive, fluid interfaces with intentional motion, WebGL shaders, and crisp typography.
                </p>
              </div>
            </div>
          </ScrollStackItem>
          <ScrollStackItem>
            <div className="flex h-full flex-col justify-between gap-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-400">03 // AI &amp; Automation</span>
                <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 font-mono text-[10px] text-amber-300">Gemini · Python · n8n</span>
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Practical AI &amp; Voice Workflows</h3>
                <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-300">
                  Integrating intelligent automation, desktop voice agents like Isabella AI, and LLM-powered pipelines that eliminate repetitive manual tasks.
                </p>
              </div>
            </div>
          </ScrollStackItem>
        </ScrollStack>
      </section>

      {/* Global Minimalist Footer */}
      <Footer />
    </main>
  );
}
