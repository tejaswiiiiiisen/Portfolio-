"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import MagicalFoliage from "@/components/MagicalFoliage";

export default function ContactPage() {
  return (
    <main className="relative min-h-screen w-full bg-black text-white overflow-hidden">
      <MagicalFoliage variant="ambient" />
      <Navbar />

      <div className="relative z-10 pt-16 sm:pt-20">
        <Contact />
      </div>

      <Footer />
    </main>
  );
}
