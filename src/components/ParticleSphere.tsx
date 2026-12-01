"use client";

import React, { memo, useEffect, useRef } from "react";
import { subscribeToFrame } from "@/lib/animationFrame";

interface Node3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  glow: string;
  pulse: number;
  phase: number;
}

interface ProjectedNode {
  x: number;
  y: number;
  z: number;
  scale: number;
  alpha: number;
  radius: number;
  color: string;
  glow: string;
}

function ParticleSphere({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !parent || !ctx) return;
    const context: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let sphereRadius = 0;
    let angleY = 0;
    let angleX = 0.2;
    let time = 0;
    let lastTime = 0;
    let visible = false;
    let unsubscribeFrame: (() => void) | null = null;

    const nodeCount = 92;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const nodes: Node3D[] = [];
    const projected: ProjectedNode[] = [];
    const drawOrder = Array.from({ length: nodeCount }, (_, index) => index);
    const connections: Array<{ a: number; b: number; weight: number }> = [];
    const sortByDepth = (a: number, b: number) => projected[a].z - projected[b].z;

    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const isIceBlue = Math.random() < 0.22;
      const node: Node3D = {
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
        radius: isIceBlue ? 2.8 : 3.2 + Math.random() * 1.8,
        color: isIceBlue ? "#38bdf8" : "#ffa31a",
        glow: isIceBlue ? "rgba(56, 189, 248, 0.9)" : "rgba(255, 150, 20, 0.9)",
        pulse: 0.6 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      };
      nodes.push(node);
      projected.push({ x: 0, y: 0, z: 0, scale: 1, alpha: 1, radius: 0, color: node.color, glow: node.glow });
    }

    // The sphere is static in local space, so build its edge list once.
    const maxConnectionDistanceSquared = 0.65 * 0.65;
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dz = a.z - b.z;
        const distanceSquared = dx * dx + dy * dy + dz * dz;
        if (distanceSquared < maxConnectionDistanceSquared) {
          connections.push({ a: i, b: j, weight: 1 - distanceSquared / maxConnectionDistanceSquared });
        }
      }
    }

    const resize = () => {
      const bounds = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      sphereRadius = Math.min(width, height) * 0.44;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !unsubscribeFrame) unsubscribeFrame = subscribeToFrame(render);
      if (!visible && unsubscribeFrame) {
        unsubscribeFrame();
        unsubscribeFrame = null;
      }
    });
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);
    resize();

    function render(timestamp: number) {
      if (!visible || document.hidden) return;

      const delta = lastTime ? Math.min(timestamp - lastTime, 32) / 16.667 : 1;
      lastTime = timestamp;
      const stepTime = delta;
      time += 0.006 * stepTime;
      angleY += 0.0018 * stepTime;
      angleX = 0.25 + Math.sin(time * 0.15) * 0.04;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const centerX = width / 2;
      const centerY = height / 2;
      const fov = 320;
      const cameraZ = 450;

      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        const x = n.x * sphereRadius;
        const y = n.y * sphereRadius;
        const z = n.z * sphereRadius;
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const scale = fov / (cameraZ + z2);
        const p = projected[i];
        p.x = centerX + x1 * scale;
        p.y = centerY + y2 * scale;
        p.z = z2;
        p.scale = scale;
        p.alpha = Math.max(0.15, Math.min(1, (z2 + sphereRadius) / (sphereRadius * 2)));
        p.radius = Math.max(1.2, n.radius * (0.8 + 0.3 * Math.sin(time * n.pulse + n.phase)) * scale);
      }

      // Sort stable indices so the precomputed connection graph remains valid.
      drawOrder.sort(sortByDepth);
      context.clearRect(0, 0, width, height);

      context.lineWidth = 0.9;
      context.strokeStyle = "#ff9b1e";
      for (let i = 0; i < connections.length; i++) {
        const edge = connections[i];
        const a = projected[edge.a];
        const b = projected[edge.b];
        context.globalAlpha = edge.weight * Math.min(a.alpha, b.alpha) * 0.4;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }

      for (let i = 0; i < nodeCount; i++) {
        const p = projected[drawOrder[i]];
        const glowRadius = p.radius * 3.2;
        context.globalAlpha = p.alpha * 0.2;
        context.fillStyle = p.glow;
        context.beginPath();
        context.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        context.fill();

        context.globalAlpha = p.alpha;
        context.fillStyle = p.color;
        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    return () => {
      unsubscribeFrame?.();
      observer.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className={`relative pointer-events-none select-none overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default memo(ParticleSphere);
