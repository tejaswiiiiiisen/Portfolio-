'use client';

import React, { useEffect, useRef } from 'react';

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  hue: number;
  prevX: number;
  prevY: number;
}

export interface FireSparksProps {
  count?: number;
  className?: string;
}

const FireSparks: React.FC<FireSparksProps> = ({ count = 58, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduceMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    resize();

    const spawnEmber = (randomY = false): Ember => {
      const x = Math.random() * width;
      const y = randomY ? Math.random() * height : height + 10 + Math.random() * 40;
      const maxLife = 4 + Math.random() * 5.5;
      return {
        x,
        y,
        prevX: x,
        prevY: y,
        vx: (Math.random() - 0.5) * 18,
        vy: -(32 + Math.random() * 68),
        size: 1.1 + Math.random() * 2.2,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
        swayAmp: 10 + Math.random() * 24,
        swayFreq: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        hue: 16 + Math.random() * 26, // fiery orange -> golden amber
      };
    };

    const embers: Ember[] = Array.from({ length: count }, () => spawnEmber(true));
    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.prevX = e.x;
        e.prevY = e.y;
        e.life += dt;

        if (e.life >= e.maxLife || e.y < -30) {
          embers[i] = spawnEmber(false);
          continue;
        }

        const t = e.life / e.maxLife;
        const fadeIn = Math.min(1, t / 0.14);
        const fadeOut = Math.min(1, (1 - t) / 0.25);
        const flicker = 0.65 + 0.35 * Math.sin(now * 0.014 + e.phase + e.life * 8);
        const alpha = fadeIn * fadeOut * flicker;

        const sway = Math.sin(e.life * e.swayFreq + e.phase) * e.swayAmp;
        e.x += (e.vx + sway) * dt;
        e.y += e.vy * dt;

        // Subtle glowing ember tail
        ctx.strokeStyle = `hsla(${e.hue}, 100%, 60%, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = e.size * 0.85;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(e.prevX, e.prevY);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();

        // Soft outer fire halo
        const glowRadius = e.size * 4.2;
        const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, glowRadius);
        grad.addColorStop(0, `hsla(${e.hue + 14}, 100%, 88%, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.3, `hsla(${e.hue}, 100%, 58%, ${(alpha * 0.72).toFixed(3)})`);
        grad.addColorStop(1, `hsla(${e.hue - 6}, 100%, 45%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(e.x, e.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[1] h-screen w-screen ${className}`.trim()}
    />
  );
};

export default FireSparks;
