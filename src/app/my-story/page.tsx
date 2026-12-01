"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AboutSection from "@/components/AboutSection";
import { DarkRevealSection } from "@/components/DarkReveal";
import MagicalFoliage from "@/components/MagicalFoliage";

export default function MyStoryPage() {
  return (
    <main className="relative min-h-screen w-full bg-black text-white overflow-hidden">
      <MagicalFoliage variant="ambient" />
      {/* Floating navigation dock */}
      <Navbar />

      {/* Main Dedicated My Story Section */}
      <div className="relative z-10 pt-16 sm:pt-20">
        <DarkRevealSection>
          <AboutSection />
        </DarkRevealSection>
      </div>

      {/* Global Minimalist Footer */}
      <Footer />
    </main>
  );
}
