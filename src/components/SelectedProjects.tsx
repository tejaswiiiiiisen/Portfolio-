"use client";

import React, { memo, useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, MotionValue } from "framer-motion";
import { ArrowRight, Github, ExternalLink, Youtube } from "lucide-react";
import { asset } from "@/lib/assetPath";
import { subscribeToFrame } from "@/lib/animationFrame";

export interface ProjectItem {
  id: number;
  number: string;
  titleWhite: string;
  titleOrange: string;
  cardTitle: string;
  subtitle: string;
  category: "Full-Stack" | "Frontend & 3D" | "Java & Systems";
  description: string;
  image: string;
  tags: string[];
  mockupAccent: string;
  githubUrl: string;
  liveUrl: string;
  youtubeUrl?: string;
}

export const projects10Data: ProjectItem[] = [
  {
    id: 0,
    number: "01",
    titleWhite: "HRMS",
    titleOrange: "PLATFORM",
    cardTitle: "01. HRMS (HUMAN RESOURCE MANAGEMENT)",
    subtitle: "Centralized platform designed to simplify HR management, attendance, leaves & payroll",
    category: "Full-Stack",
    description:
      "HRMS is a centralized platform designed to simplify HR management by helping HR managers manage employees, attendance, leaves, payroll, and performance while allowing employees to access and manage their daily work activities efficiently.",
    image: "/images/projects/hrms-preview.jpg",
    tags: ["Stack // MERN", "HRMS // Enterprise", "Auth // JWT", "RBAC // Payroll"],
    mockupAccent: "#ff7a18",
    githubUrl: "https://github.com/tejaswiiiiiisen",
    liveUrl: "https://tejaswiiiiiisen.github.io/HRMS-project-/",
  },
  {
    id: 99,
    number: "02",
    titleWhite: "WHITELABELING",
    titleOrange: "ENGINE",
    cardTitle: "02. WHITELABELING PLATFORM",
    subtitle: "Brand customization platform supporting code and no-code website modification",
    category: "Full-Stack",
    description:
      "A smart platform that allows businesses to customize and manage websites under their own brand. It supports both code and no-code customization, enabling developers and non-technical users to modify website content, images, logos, colors, and forms without building everything from scratch.",
    image: "/images/projects/whitelabeling-preview.jpg",
    tags: ["No-Code // CMS", "Multi-Tenant", "Core // Next.js", "Custom Themes"],
    mockupAccent: "#38bdf8",
    githubUrl: "https://github.com/tejaswiiiiiisen",
    liveUrl: "https://tejaswiiiiiisen.github.io/WhiteLabeling/",
  },
  {
    id: 98,
    number: "03",
    titleWhite: "HOTEL",
    titleOrange: "MANAGEMENT",
    cardTitle: "03. HOTEL MANAGEMENT SYSTEM",
    subtitle: "Centralized multi-hotel management platform for operations, bookings & room tracking",
    category: "Full-Stack",
    description:
      "A centralized hotel management platform that allows a single organization to manage multiple hotels from one dashboard. It enables administrators to monitor hotel operations, manage employees, track room availability, handle client details, orders, bookings, check-ins, and check-outs while maintaining complete control over all hotel activities.",
    image: "/images/projects/hotel-team.jpg",
    tags: ["Full-Stack", "Multi-Hotel", "Bookings // POS", "Room & Staff"],
    mockupAccent: "#f59e0b",
    githubUrl: "https://github.com/tejaswiiiiiisen",
    liveUrl: "https://tejaswiiiiiisen.github.io/Hotel-Management-System/#/login",
  },
  {
    id: 97,
    number: "04",
    titleWhite: "SMART",
    titleOrange: "SALON",
    cardTitle: "04. SMART SALON MANAGEMENT SYSTEM",
    subtitle: "Modern platform designed to simplify and manage daily salon operations",
    category: "Full-Stack",
    description:
      "Smart Salon Management System is a modern platform designed to simplify and manage daily salon operations. It helps salon owners manage appointments, customer records, staff details, services, billing, payments, and booking schedules from a single dashboard. The platform makes salon management easier, improves customer experience, tracks business performance, and keeps all salon activities organized and efficient.",
    image: "/images/projects/smart-salon-preview.jpg",
    tags: ["Full-Stack", "Salon Operations", "Billing & Bookings", "Appointments"],
    mockupAccent: "#ec4899",
    githubUrl: "https://github.com/tejaswiiiiiisen",
    liveUrl: "https://tejaswiiiiiisen.github.io/Nexora-Hair-Studio/",
  },
  {
    id: 96,
    number: "05",
    titleWhite: "BOOKSTORE",
    titleOrange: "PLATFORM",
    cardTitle: "05. BOOKSTORE (ONLINE BOOK SHOPPING)",
    subtitle: "Online book shopping platform where users can explore, search, and purchase books",
    category: "Full-Stack",
    description:
      "BookStore is an online book shopping platform where users can explore books, view details, search for their favourite titles, and purchase books through a simple and user-friendly interface.",
    image: "/images/projects/bookstore-preview.jpg",
    tags: ["E-Commerce", "Book Catalog", "Cart & Checkout", "Search & Orders"],
    mockupAccent: "#d97706",
    githubUrl: "https://github.com/tejaswiiiiiisen",
    liveUrl: "https://tejaswiiiiiisen.github.io/BookStore/",
  },
  {
    id: 95,
    number: "06",
    titleWhite: "LAPTOP",
    titleOrange: "ASSISTANT",
    cardTitle: "06. LAPTOP ASSISTANT (SMART DESKTOP AI)",
    subtitle: "All-in-one smart desktop assistant for calls, messaging, automation & laptop control",
    category: "Full-Stack",
    description:
      "Laptop Assistant is an all-in-one smart desktop assistant designed to handle everyday tasks such as WhatsApp messaging, voice and video calling, sending emails, opening applications, managing files, browsing the internet, setting reminders, and controlling laptop operations through simple voice or text commands.",
    image: "/images/projects/laptop-assistant-preview.jpg",
    tags: ["AI Agent", "Python // Automation", "Voice & Chat", "Desktop OS"],
    mockupAccent: "#f97316",
    githubUrl: "https://github.com/tejaswiiiiiisen",
    liveUrl: "https://tejaswisen.dev",
    youtubeUrl: "https://youtu.be/mbvlXdWlE0U",
  },
  {
    id: 1,
    number: "07",
    titleWhite: "MALIK",
    titleOrange: "BROTHER",
    cardTitle: "07. MALIK BROTHER",
    subtitle: "Food delivery and home services in one convenient platform",
    category: "Full-Stack",
    description:
      "Malik Brother is a multi-service platform that allows customers to order food for home delivery and book various home services conveniently. It connects customers with service providers, making everyday needs like food delivery, home maintenance, and other household services accessible through a single platform.",
    image: "/images/projects/malik-brothers-preview.jpg",
    tags: ["Food Delivery", "Home Services", "Service Marketplace", "On-Demand Platform"],
    mockupAccent: "#ef4444",
    githubUrl: "https://github.com/tejaswiiiiiisen/Malik-brothers",
    liveUrl: "https://tejaswiiiiiisen.github.io/Malik-brothers/",
  },
  {
    id: 2,
    number: "02",
    titleWhite: "NEXUS API",
    titleOrange: "GATEWAY",
    cardTitle: "02. NEXUS API GATEWAY",
    subtitle: "High-throughput REST & GraphQL rate-limiting dashboard",
    category: "Full-Stack",
    description:
      "Enterprise microservice routing layer handling over 250k req/sec with Redis sliding-window token bucket throttling, distributed JWT validation, and real-time telemetry streaming pipelines.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
    tags: ["Backend // Node.js", "Framework // Express", "Cache // Redis", "Lang // TypeScript"],
    mockupAccent: "#38bdf8",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 3,
    number: "03",
    titleWhite: "SMART LIBRARY",
    titleOrange: "SYSTEM",
    cardTitle: "03. SMART LIBRARY SYSTEM",
    subtitle: "Desktop & web catalog management with automated tracking",
    category: "Java & Systems",
    description:
      "Multi-threaded catalog inventory system managing 50,000+ catalogued assets with RFID barcode scanning integration, automated penalty algorithms, and relational ACID persistence.",
    image: "https://images.unsplash.com/photo-1507842229451-7f01be7fe7ab?auto=format&fit=crop&w=800&q=80",
    tags: ["Core // Java", "Architecture // Spring", "Database // MySQL", "UI // JavaFX"],
    mockupAccent: "#f97316",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 4,
    number: "04",
    titleWhite: "SKILLORAPATH",
    titleOrange: "EDTECH",
    cardTitle: "04. SKILLORAPATH EDTECH",
    subtitle: "Full-stack learning platform with progress & quiz engine",
    category: "Full-Stack",
    description:
      "Modern adaptive LMS featuring algorithmic learning pathways, interactive in-browser code sandboxes, dynamic quiz validation engines, and automated certificate generation.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    tags: ["Frontend // React", "Backend // Node.js", "Database // MongoDB", "Styling // Tailwind"],
    mockupAccent: "#a855f7",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 5,
    number: "05",
    titleWhite: "PULSEPAY",
    titleOrange: "FINTECH",
    cardTitle: "05. PULSEPAY FINTECH",
    subtitle: "Real-time expense splitter & transaction analytics app",
    category: "Full-Stack",
    description:
      "Peer-to-peer ledger reconciler featuring debt-minimization graph algorithms, multi-currency ledger conversions, and dynamic financial health visualizations with Chart.js.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    tags: ["Frontend // React", "Engine // Express", "Metrics // Chart.js", "Database // MongoDB"],
    mockupAccent: "#10b981",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 6,
    number: "06",
    titleWhite: "DEVCOLLAB",
    titleOrange: "STUDIO",
    cardTitle: "06. DEVCOLLAB STUDIO",
    subtitle: "Live multi-user code editor & room-based whiteboard",
    category: "Frontend & 3D",
    description:
      "Collaborative multiplayer development environment powered by Operational Transformation and WebSockets for sub-15ms multi-cursor synchronization and shared infinite canvases.",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
    tags: ["Sockets // Socket.io", "UI // React", "Backend // Node.js", "P2P // WebRTC"],
    mockupAccent: "#06b6d4",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 7,
    number: "07",
    titleWhite: "MARITIME",
    titleOrange: "ACADEMY",
    cardTitle: "07. MARITIME ACADEMY",
    subtitle: "Course booking & cadet inquiry platform with media showcase",
    category: "Full-Stack",
    description:
      "Institutional maritime training portal featuring multi-tier administrative workflows, digital cadet verification, secure tuition processing, and dynamic simulator schedule management.",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
    tags: ["Core // Next.js", "Styling // Tailwind", "Backend // Node.js", "Database // MongoDB"],
    mockupAccent: "#0ea5e9",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 8,
    number: "08",
    titleWhite: "TASKFLOW",
    titleOrange: "KANBAN",
    cardTitle: "08. TASKFLOW KANBAN",
    subtitle: "Drag-and-drop sprint manager with role-based auth",
    category: "Full-Stack",
    description:
      "Agile project orchestration tool with optimistic UI drag-and-drop card reordering, granular role-based access control, sprint velocity trackers, and real-time activity audit streams.",
    image: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=800&q=80",
    tags: ["Stack // MERN", "Auth // JWT", "State // Redux", "Drag & Drop"],
    mockupAccent: "#f59e0b",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 9,
    number: "09",
    titleWhite: "CLOUDVAULT",
    titleOrange: "STORAGE",
    cardTitle: "09. CLOUDVAULT STORAGE",
    subtitle: "Encrypted file upload, preview & shareable link manager",
    category: "Full-Stack",
    description:
      "Zero-knowledge client-side encrypted cloud storage service with chunked parallel file uploads, automated thumbnail compression workers, and time-expiring signed access URLs.",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80",
    tags: ["Runtime // Node.js", "Database // MongoDB", "Cloud // AWS S3", "Backend // Express"],
    mockupAccent: "#6366f1",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
  {
    id: 10,
    number: "10",
    titleWhite: "AETHER WEATHER",
    titleOrange: "3D VISUALIZER",
    cardTitle: "10. AETHER WEATHER 3D",
    subtitle: "Live geolocation weather visualizer with dynamic shaders",
    category: "Frontend & 3D",
    description:
      "Hyper-local weather visualization platform rendering atmospheric pressure systems, wind particle vectors, and volumetric cloud precipitation in hardware-accelerated 3D shaders.",
    image: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=800&q=80",
    tags: ["Core // JavaScript", "Graphics // WebGL", "API // REST Weather", "Styling // Tailwind"],
    mockupAccent: "#38bdf8",
    githubUrl: "https://github.com",
    liveUrl: "https://github.com",
  },
];

// Alias for backwards compatibility
export const projects15Data = projects10Data;
const visibleProjects = projects10Data.slice(0, 7);

// Atmospheric Warm Embers & Lens Flare Particles Canvas Effect (inspired by image_6.png)
const SandSmokeCanvas = memo(function SandSmokeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const context: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let visible = false;
    let lastTime = 0;
    let unsubscribeFrame: (() => void) | null = null;

    const onResize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);

    interface EmberParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      maxAlpha: number;
      life: number;
      maxLife: number;
      color: string;
      glow: number;
    }

    const particles: EmberParticle[] = [];
    const count = 55;

    const emberColors = [
      "rgba(255, 170, 50, 1)",
      "rgba(255, 120, 20, 1)",
      "rgba(255, 200, 100, 1)",
      "rgba(240, 90, 15, 1)",
    ];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.45) * 0.5,
        vy: -(Math.random() * 0.7 + 0.2),
        size: Math.random() < 0.75 ? Math.random() * 2 + 1 : Math.random() * 4 + 2.5,
        alpha: Math.random() * 0.5,
        maxAlpha: Math.random() * 0.7 + 0.25,
        life: Math.random() * 120,
        maxLife: Math.random() * 160 + 80,
        color: emberColors[Math.floor(Math.random() * emberColors.length)],
        glow: Math.random() * 12 + 4,
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !unsubscribeFrame) unsubscribeFrame = subscribeToFrame(render);
      if (!visible && unsubscribeFrame) {
        unsubscribeFrame();
        unsubscribeFrame = null;
      }
    });
    observer.observe(canvas);

    function render(timestamp: number) {
      if (!visible || document.hidden) return;
      const frameScale = lastTime ? Math.min(timestamp - lastTime, 32) / 16.667 : 1;
      lastTime = timestamp;
      context.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += frameScale;
        p.x += (p.vx + Math.sin(p.life * 0.03) * 0.4) * frameScale;
        p.y += p.vy * frameScale;

        const progress = p.life / p.maxLife;
        if (progress < 0.2) {
          p.alpha = (progress / 0.2) * p.maxAlpha;
        } else if (progress > 0.6) {
          p.alpha = ((1 - progress) / 0.4) * p.maxAlpha;
        }

        if (p.life >= p.maxLife || p.y < -15 || p.x > width + 20 || p.x < -20) {
          p.life = 0;
          p.x = Math.random() * width;
          p.y = height + Math.random() * 15;
          p.alpha = 0;
        }

        context.globalAlpha = p.alpha;
        context.fillStyle = p.color;
        context.shadowColor = "#ff8800";
        context.shadowBlur = p.glow;
        context.beginPath();
        context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      }
      context.globalAlpha = 1;

    }

    onResize();

    return () => {
      unsubscribeFrame?.();
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
    />
  );
});

function wrapArcIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

function shortestArcDelta(pos: number, itemIndex: number, count: number): number {
  let d = itemIndex - (pos % count);
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

interface RightProjectArcProps {
  projects: ProjectItem[];
  activeIdx: number;
  onSelect: (index: number) => void;
}

function RightProjectArc({ projects, activeIdx, onSelect }: RightProjectArcProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const arcItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const targetPosRef = useRef<number>(activeIdx);
  const currentPosRef = useRef<number>(activeIdx);
  const lastNotifiedRef = useRef<number>(activeIdx);
  const snapTimerRef = useRef<number | null>(null);
  const dragRef = useRef({ active: false, pointerId: -1, lastY: 0, totalMove: 0, wasDragged: false });

  const count = projects.length;
  const currentProject = projects[activeIdx] || projects[0];

  useEffect(() => {
    if (count <= 0) return;
    if (activeIdx !== lastNotifiedRef.current) {
      lastNotifiedRef.current = activeIdx;
      const delta = shortestArcDelta(targetPosRef.current, activeIdx, count);
      targetPosRef.current += delta;
    }
  }, [activeIdx, count]);

  useEffect(() => {
    if (count <= 0) return;
    let rafId = 0;
    let lastTime = performance.now();
    const smoothing = 180;
    const itemStepPx = 56;
    const radiusPx = 300;
    const curve = 1;
    const tilt = 6;
    const fade = 0.25;
    const minOpacity = 0.08;
    const blur = 1.8;

    const runFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const rate = 1000 / smoothing;
      const alpha = 1 - Math.exp(-rate * dt);
      currentPosRef.current += (targetPosRef.current - currentPosRef.current) * alpha;

      const pos = currentPosRef.current;
      for (let i = 0; i < count; i++) {
        const el = arcItemRefs.current[i];
        if (!el) continue;

        const delta = shortestArcDelta(pos, i, count);
        const absDelta = Math.abs(delta);

        // Hide the center slot label because the full active project card renders there
        if (absDelta < 0.48) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        // Push neighboring arc items cleanly above & below the full active project card
        const signedOffset = delta > 0 ? delta + 2.35 : delta - 2.35;
        const angleRad = (signedOffset * itemStepPx) / radiusPx;
        const y = Math.sin(angleRad) * radiusPx;
        const arcOffset = (1 - Math.cos(angleRad)) * radiusPx * curve * 0.45;
        const x = -arcOffset;
        const rotateDeg = -delta * tilt;

        const proximity = Math.max(0, 1 - absDelta * 0.45);
        const opacity = Math.max(minOpacity, 0.82 - (absDelta - 0.5) * fade);
        const itemBlur = Math.min(6, Math.max(0.6, (absDelta - 0.3) * blur));

        el.style.transform = `translate3d(${x.toFixed(2)}px, calc(-50% + ${y.toFixed(2)}px), 0) rotate(${rotateDeg.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = `blur(${itemBlur.toFixed(2)}px)`;
        el.style.setProperty("--ow-p", proximity.toFixed(3));
        el.style.pointerEvents = opacity > minOpacity + 0.03 ? "auto" : "none";
      }

      rafId = requestAnimationFrame(runFrame);
    };

    rafId = requestAnimationFrame(runFrame);
    return () => cancelAnimationFrame(rafId);
  }, [count]);

  const commitPos = useCallback(
    (rawPos: number) => {
      const idx = wrapArcIndex(Math.round(rawPos), count);
      if (idx !== lastNotifiedRef.current) {
        lastNotifiedRef.current = idx;
        onSelect(idx);
      }
    },
    [count, onSelect]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || count <= 0) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const step = (e.deltaY || e.deltaX) * 0.0085;
      targetPosRef.current += step;
      commitPos(targetPosRef.current);

      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => {
        const snapped = Math.round(targetPosRef.current);
        targetPosRef.current = snapped;
        commitPos(snapped);
      }, 140);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    };
  }, [commitPos, count]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Featured projects wheel"
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        dragRef.current = { active: true, pointerId: e.pointerId, lastY: e.clientY, totalMove: 0, wasDragged: false };
      }}
      onPointerMove={(e) => {
        const d = dragRef.current;
        if (!d.active || d.pointerId !== e.pointerId) return;
        const dy = e.clientY - d.lastY;
        d.lastY = e.clientY;
        d.totalMove += Math.abs(dy);
        if (d.totalMove > 4) {
          d.wasDragged = true;
          targetPosRef.current -= dy / 56;
          commitPos(targetPosRef.current);
        }
      }}
      onPointerUp={(e) => {
        const d = dragRef.current;
        if (!d.active || d.pointerId !== e.pointerId) return;
        d.active = false;
        if (d.wasDragged) {
          const snapped = Math.round(targetPosRef.current);
          targetPosRef.current = snapped;
          commitPos(snapped);
          window.setTimeout(() => {
            dragRef.current.wasDragged = false;
          }, 50);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          onSelect(wrapArcIndex(activeIdx + 1, count));
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          onSelect(wrapArcIndex(activeIdx - 1, count));
        }
      }}
      style={{ "--ow-active": "#B7471F", "--ow-text": "#737373" } as React.CSSProperties}
      className="relative flex flex-col items-start justify-center text-left z-20 w-full max-w-[90vw] sm:max-w-[420px] lg:max-w-[460px] min-h-[470px] outline-none"
    >
      {/* Curved 3D-Arc Neighboring Project Titles Above & Below */}
      <div className="pointer-events-none absolute inset-0 overflow-visible hidden sm:block">
        {projects.map((p, i) => (
          <button
            key={`arc-${p.id}`}
            ref={(el) => {
              arcItemRefs.current[i] = el;
            }}
            type="button"
            onClick={() => {
              if (dragRef.current.wasDragged) return;
              onSelect(i);
            }}
            style={{
              color:
                "color-mix(in srgb, var(--ow-text) calc((1 - var(--ow-p, 0)) * 100%), var(--ow-active) calc(var(--ow-p, 0) * 100%))",
            }}
            className="absolute left-0 top-1/2 origin-left text-left font-black uppercase tracking-tight text-2xl lg:text-3xl whitespace-nowrap cursor-pointer transition-colors"
          >
            {p.titleWhite} <span className="text-[#B7471F]/80">{p.titleOrange}</span>
          </button>
        ))}
      </div>

      {/* Active Center Project Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentProject.id}
          initial={{ opacity: 0, y: 18, scale: 0.97, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -18, scale: 0.97, filter: "blur(4px)" }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col w-full"
        >
          {/* Atmospheric Warm Ember Mist Aura in Background */}
          <div className="pointer-events-none absolute -inset-10 bg-[radial-gradient(ellipse_at_35%_45%,rgba(255,122,24,0.35)_0%,rgba(234,88,12,0.14)_45%,transparent_75%)] blur-3xl opacity-85" />

          {/* Massive Bold Split-Color Headline with LIVE Embers Particles Canvas */}
          <div className="relative z-10">
            <div className="absolute -inset-x-12 -inset-y-8 pointer-events-none z-0 overflow-hidden">
              <SandSmokeCanvas />
            </div>

            <h2 className="relative z-10 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[0.95] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              <span className="text-white block uppercase tracking-tight drop-shadow-[0_0_24px_rgba(255,255,255,0.25)]">
                {currentProject.titleWhite}
              </span>
              <span className="bg-gradient-to-r from-[#ff9900] via-[#ff7a18] to-[#ff5500] bg-clip-text text-transparent block mt-1 uppercase tracking-tight drop-shadow-[0_0_30px_rgba(255,122,24,0.7)] animate-sandSmokeGlow">
                {currentProject.titleOrange}
              </span>
            </h2>
          </div>

          {/* Concise Description Paragraph */}
          <p className="relative z-10 mt-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-light">
            {currentProject.description}
          </p>

          {/* 4 Dark Pill-Shaped Tech Stack Tags with Glowing Amber Dots */}
          <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5 w-full">
            {currentProject.tags.map((tag, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/10 bg-black/60 backdrop-blur-md text-[11px] font-mono text-neutral-300 hover:border-orange-500/40 hover:text-white transition-all truncate shadow-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff9900] shadow-[0_0_6px_#ff9900]" />
                <span className="truncate">{tag}</span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="relative z-10 mt-5 flex items-center gap-3 w-full">
            <a
              href={currentProject.githubUrl || "https://github.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-black/60 backdrop-blur-md hover:bg-white/10 hover:border-white/40 text-xs font-mono text-white transition-all shadow-sm active:scale-95"
            >
              <Github className="w-4 h-4 text-neutral-300" />
              <span>GitHub</span>
            </a>

            {currentProject.youtubeUrl && (
              <a
                href={currentProject.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-red-400/30 bg-red-950/40 text-xs font-mono text-red-200 transition-all hover:border-red-400/60 hover:bg-red-900/50 active:scale-95"
              >
                <Youtube className="w-4 h-4 text-red-400" />
                <span>YouTube</span>
              </a>
            )}

            <a
              href={currentProject.liveUrl || "https://github.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#ff9900] to-[#ff7a18] hover:from-[#ffa726] hover:to-[#ff8a3d] text-black font-bold text-xs font-mono transition-all shadow-[0_0_20px_rgba(255,153,0,0.55)] active:scale-95"
            >
              <ExternalLink className="w-4 h-4 text-black" />
              <span>Visit Now</span>
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface SelectedProjectsProps {
  scrollYProgress?: MotionValue<number>;
}

function SelectedProjects({ scrollYProgress }: SelectedProjectsProps) {
  const [manualIdx, setManualIdx] = useState<number>(0);
  const activeIndexRef = useRef(0);
  const isManualRef = useRef(false);
  const projects = visibleProjects;

  // Track scroll progress to update active card index automatically
  useEffect(() => {
    if (!scrollYProgress || isManualRef.current) return;

    const unsubscribe = scrollYProgress.on("change", (latest) => {
      // Range: 0.48 to 0.82
      if (latest >= 0.48 && latest <= 0.82) {
        const progressInRange = (latest - 0.48) / (0.82 - 0.48);
        const nextIdx = Math.min(
          projects.length - 1,
          Math.max(0, Math.floor(progressInRange * projects.length))
        );
        if (nextIdx !== activeIndexRef.current) {
          activeIndexRef.current = nextIdx;
          setManualIdx(nextIdx);
        }
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress, projects.length]);

  const activeIdx = Math.min(manualIdx, projects.length - 1);
  const currentProject = projects[activeIdx] || projects[0];

  const handleSelectCard = useCallback((index: number) => {
    isManualRef.current = true;
    activeIndexRef.current = index;
    setManualIdx(index);
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-8 md:p-12 pointer-events-auto select-none">
      {/* 3-Column Luxury Layout Framing the Fixed Portrait in Center */}
      <div className="relative w-full h-full flex items-center justify-between">

        {/* ================= LEFT COLUMN: 10-Project Sliding Window Wallet Stack ================= */}
        <div className="relative flex items-center gap-4 z-20 max-w-[90vw] sm:max-w-[420px] lg:max-w-[450px]">

          {/* Far-Left Vertical Progress Rail & Counter */}
          <div className="flex flex-col items-center justify-between self-stretch py-4">
            {/* Top Counter */}
            <div className="font-mono text-xs font-bold text-[#ff9900] tracking-wider drop-shadow-[0_0_8px_rgba(255,153,0,0.6)]">
              {currentProject.number}
            </div>

            {/* Vertical Dot Rail */}
            <div className="relative flex flex-col items-center gap-2 my-3 h-[250px] justify-center">
              <div className="absolute inset-y-0 w-[1px] bg-white/10" />
              {projects.map((p, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectCard(idx)}
                    className={`relative z-10 rounded-full transition-all duration-300 ${isActive
                        ? "w-2.5 h-2.5 bg-[#ff9900] shadow-[0_0_10px_#ff9900]"
                        : "w-1.5 h-1.5 bg-white/20 hover:bg-white/50"
                      }`}
                    title={p.titleWhite}
                  />
                );
              })}
            </div>

            {/* Bottom Total */}
            <div className="font-mono text-[10px] text-neutral-400">
              / {String(projects.length).padStart(2, "0")}
            </div>
          </div>

          {/* Cards Stack & Futuristic Retro Metallic TV Display */}
          <div className="flex flex-col items-center">
            {/* 3D-Layered Futuristic Smart Monitor Setup */}
            <div className="relative w-[320px] sm:w-[370px] lg:w-[410px] min-h-[340px] flex items-center justify-center">
              {/* Fixed TV frame; only its screen image changes with scroll. */}
              <div
                className="relative w-full rounded-3xl bg-gradient-to-b from-[#565b66] via-[#33373f] to-[#1a1b1f] p-3 sm:p-3.5 border-2 border-[#6c7280] shadow-[0_28px_65px_rgba(0,0,0,0.95),0_0_35px_rgba(255,140,0,0.22)] transition-all z-10 group/card"
                style={{
                  transform: "perspective(1200px) rotateY(7deg) rotateX(2deg)",
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Left Industrial Cooling Grille / Ventilation Slots */}
                <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-20">
                  <div className="w-1 h-3.5 rounded-full bg-black/75 border-r border-white/20 shadow-inner" />
                  <div className="w-1 h-3.5 rounded-full bg-black/75 border-r border-white/20 shadow-inner" />
                  <div className="w-1 h-3.5 rounded-full bg-black/75 border-r border-white/20 shadow-inner" />
                  <div className="w-1 h-3.5 rounded-full bg-black/75 border-r border-white/20 shadow-inner" />
                  <div className="w-1 h-3.5 rounded-full bg-black/75 border-r border-white/20 shadow-inner" />
                </div>

                {/* Top Metallic Bevel Highlight */}
                <div className="absolute inset-x-6 top-1 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none" />

                {/* Blinking red TV status light */}
                <div className="absolute top-4 right-5 z-20 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-red-950 shadow-[0_0_10px_rgba(239,68,68,0.55)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.95)]" />
                </div>

                {/* Recessed Screen Cavity */}
                <div className="relative rounded-2xl bg-[#0c0d10] p-2.5 sm:p-3 border border-black/90 shadow-[inset_0_4px_16px_rgba(0,0,0,0.95)]">
                  {/* Glowing Curved Amber CRT Glass Screen Rim */}
                  <div className="relative rounded-xl border-2 border-[#ff9900]/85 shadow-[0_0_24px_rgba(255,153,0,0.65),inset_0_0_28px_rgba(255,153,0,0.5)] overflow-hidden aspect-[16/10] bg-black">
                    {/* Project Screen Image (Octocat or project screenshot) */}
                    <img
                      src={asset(currentProject.image)}
                      alt={currentProject.titleWhite}
                      className="w-full h-full object-cover object-center transform group-hover/card:scale-105 transition-transform duration-700"
                    />

                    {/* CRT Scanline Texture Overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px] opacity-40 z-10" />

                    {/* Curved Glass Bulb Reflection Glare */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.07] to-transparent opacity-80 z-10" />

                    {/* Amber Ambient Backlight Glow around edges */}
                    <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-amber-400/30 z-10" />
                  </div>
                </div>

                {/* Integrated Metallic Bezel Control Console with Tactile Push-Buttons */}
                <div className="mt-2.5 rounded-xl bg-gradient-to-b from-[#343840] via-[#24262c] to-[#17181b] border-t border-white/20 p-2 sm:p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] flex items-center justify-between gap-2.5">
                  {/* Dark Tactile GitHub Push-Button */}
                  <a
                    href={currentProject.githubUrl || "https://github.com"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-b from-[#2a2c32] to-[#1a1b1f] border border-white/15 hover:border-white/35 text-xs font-mono font-medium text-neutral-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_4px_rgba(0,0,0,0.7)] active:translate-y-0.5 active:shadow-inner transition-all group/btn"
                  >
                    <Github className="w-3.5 h-3.5 text-neutral-300 group-hover/btn:text-white transition-colors" />
                    <span>GitHub</span>
                  </a>

                  {currentProject.youtubeUrl && (
                    <a
                      href={currentProject.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Watch on YouTube"
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-[#291313] border border-red-400/25 hover:border-red-400/60 text-xs font-mono font-medium text-red-200 transition-all group/btn"
                    >
                      <Youtube className="w-3.5 h-3.5 text-red-400" />
                      <span>YouTube</span>
                    </a>
                  )}

                  {/* Glowing Amber 'Visit Now' Tactile Push-Button */}
                  <a
                    href={currentProject.liveUrl || "https://github.com"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-[#ff9900] via-[#ff7a18] to-[#ff5500] hover:from-[#ffa726] hover:to-[#ff8a3d] text-black font-extrabold text-xs font-mono shadow-[0_0_20px_rgba(255,140,0,0.75),inset_0_1px_0_rgba(255,255,255,0.45),0_2px_4px_rgba(0,0,0,0.5)] active:translate-y-0.5 active:shadow-inner hover:brightness-110 transition-all group/btn"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-black" />
                    <span>Visit Now</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= CENTER COLUMN: Clear Area for Portrait (Fixed & Crisp) ================= */}
        <div className="flex-1 pointer-events-none" />

        {/* ================= RIGHT COLUMN: OptionWheel Arc + Synced Project Information ================= */}
        <RightProjectArc
          projects={projects}
          activeIdx={activeIdx}
          onSelect={handleSelectCard}
        />
      </div>
    </div>
  );
}

export default memo(SelectedProjects);
