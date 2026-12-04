"use client";

import React, { useEffect, useRef } from "react";
import "./LaserFlow.css";

export interface LaserFlowProps {
  color?: string;
  beamPosition?: number;
  beamWidth?: number;
  intensity?: number;
  intro?: boolean;
  surfaceRef?: React.RefObject<HTMLElement | null>;
  surfaceLevel?: number;
  flare?: number;
  spread?: number;
  spill?: number;
  fog?: number;
  seed?: number;
  dust?: number;
  streaks?: number;
  dots?: number;
  pulse?: number;
  speed?: number;
  mouseInteraction?: boolean;
  revealImage?: string;
  revealRadius?: number;
  revealOpacity?: number;
  theme?: "dark" | "light";
  paused?: boolean;
  className?: string;
  zIndex?: number;
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, v];
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hh = ((h % 1) + 1) % 1;
  const i = Math.floor(hh * 6);
  const f = hh * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0:
      return [v, t, p];
    case 1:
      return [q, v, p];
    case 2:
      return [p, v, t];
    case 3:
      return [p, q, v];
    case 4:
      return [t, p, v];
    default:
      return [v, p, q];
  }
}

function toRgb(hexOrCss: string): [number, number, number] {
  if (typeof document === "undefined") return [1, 0.42, 0];
  const probeCanvas = document.createElement("canvas");
  probeCanvas.width = 1;
  probeCanvas.height = 1;
  const probeContext = probeCanvas.getContext("2d");
  if (!probeContext) return [1, 0.42, 0];
  probeContext.fillStyle = "#ff6b00";
  probeContext.fillStyle = hexOrCss;
  const normalized = probeContext.fillStyle;
  if (normalized.startsWith("#")) {
    const clean = normalized.slice(1);
    const num = parseInt(clean, 16);
    if (!Number.isNaN(num)) {
      return [
        ((num >> 16) & 255) / 255,
        ((num >> 8) & 255) / 255,
        (num & 255) / 255,
      ];
    }
  }
  const match = normalized.match(/(\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return [
      Number(match[1]) / 255,
      Number(match[2]) / 255,
      Number(match[3]) / 255,
    ];
  }
  return [1, 0.42, 0];
}

// Derive a 16-tone HSV palette from primary RGB (white-hot core -> amber/gold -> fiery orange -> deep burnt-orange/crimson)
function buildTints(baseRgb: [number, number, number]): Float32Array {
  const [h, s, v] = rgbToHsv(baseRgb[0], baseRgb[1], baseRgb[2]);
  const out = new Float32Array(16 * 3);

  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    let toneH = h;
    let toneS = s;
    let toneV = v;

    if (t < 0.25) {
      // White-hot core -> warm gold
      const k = t / 0.25;
      toneH = h + 0.04 * (1 - k);
      toneS = s * (0.12 + 0.65 * k);
      toneV = 1.0;
    } else if (t < 0.55) {
      // Warm amber/gold -> primary fiery orange
      const k = (t - 0.25) / 0.3;
      toneH = h + 0.025 * (1 - k);
      toneS = Math.min(1, s * (0.8 + 0.2 * k));
      toneV = Math.max(0.85, v);
    } else if (t < 0.8) {
      // Fiery orange -> burnt-orange edge band
      const k = (t - 0.55) / 0.25;
      toneH = h - 0.02 * k;
      toneS = Math.min(1, s * 1.05);
      toneV = v * (1.0 - 0.32 * k);
    } else {
      // Deep crimson/burnt-orange ambient haze
      const k = (t - 0.8) / 0.2;
      toneH = h - 0.045 * k;
      toneS = Math.min(1, s);
      toneV = v * (0.68 - 0.48 * k);
    }

    const [r, g, b] = hsvToRgb(toneH, toneS, Math.max(0.05, toneV));
    out[i * 3] = r;
    out[i * 3 + 1] = g;
    out[i * 3 + 2] = b;
  }

  return out;
}

export default function LaserFlow({
  color = "#ff6b00",
  beamPosition = 0.5,
  beamWidth = 1,
  intensity = 1,
  intro = true,
  surfaceRef,
  surfaceLevel = 0.22,
  flare = 1,
  spread = 1,
  spill = 1,
  fog = 0.9,
  seed = 1,
  dust = 0.9,
  streaks = 0.9,
  dots = 0,
  pulse = 0.6,
  speed = 1,
  mouseInteraction = true,
  revealImage,
  revealRadius = 180,
  revealOpacity = 0.45,
  theme = "dark",
  paused = false,
  className = "",
  zIndex = 20,
}: LaserFlowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tintsRef = useRef<Float32Array>(buildTints([1, 0.42, 0]));

  useEffect(() => {
    tintsRef.current = buildTints(toRgb(color));
  }, [color]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let vbo: WebGLBuffer | null = null;
    let revealTex: WebGLTexture | null = null;
    let hasRevealTex = false;

    let rafId: number | null = null;
    let isVisible = true;
    let isContextLost = false;

    const startTime = performance.now();
    let lastTime = startTime;
    let simTime = 0;

    // Intro drop spring state
    let introPos = intro && !prefersReducedMotion ? 0 : 1;
    let introVel = 0;

    // Pointer spring state (normalized UV [0..1], y=0 bottom in GL)
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let mouseVelX = 0;
    let mouseVelY = 0;
    let mouseActive = 0;
    let targetMouseActive = 0;

    const vertexShaderSource = `#version 300 es
      precision highp float;
      in vec2 aPos;
      out vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `#version 300 es
      precision highp float;

      in vec2 vUv;
      out vec4 fragColor;

      uniform vec2 uResolution;
      uniform float uTime;
      uniform float uIntro;
      uniform float uBeamX;
      uniform float uBeamWidth;
      uniform float uIntensity;
      uniform vec4 uSurfaceRect; // (left, top, width, height) in pixels from top-left
      uniform float uSurfaceRadius; // px
      uniform float uFlare;
      uniform float uSpread;
      uniform float uSpill;
      uniform float uFog;
      uniform float uSeed;
      uniform float uDust;
      uniform float uStreaks;
      uniform float uDots;
      uniform float uPulse;
      uniform float uDarkTheme;
      uniform vec3 uTints[16];
      uniform vec3 uMouse; // (uvX, uvY, active)
      uniform sampler2D uRevealTex;
      uniform float uHasReveal;
      uniform float uRevealRadius;
      uniform float uRevealOpacity;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.05 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      vec3 samplePalette(float t) {
        float scaled = clamp(t, 0.0, 1.0) * 15.0;
        int idx = int(floor(scaled));
        int nextIdx = min(idx + 1, 15);
        return mix(uTints[idx], uTints[nextIdx], fract(scaled));
      }

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
      }

      void main() {
        vec2 fragPx = vec2(vUv.x * uResolution.x, (1.0 - vUv.y) * uResolution.y);
        float aspect = uResolution.x / max(1.0, uResolution.y);

        // Surface impact geometry in pixel coordinates (top-left origin)
        float surfLeft = uSurfaceRect.x;
        float surfTop = uSurfaceRect.y;
        float surfW = max(20.0, uSurfaceRect.z);
        float surfH = max(40.0, uSurfaceRect.w);
        float surfRight = surfLeft + surfW;
        float surfCenterX = surfLeft + surfW * 0.5;

        float beamPxX = clamp(uBeamX * uResolution.x, surfLeft + 16.0, surfRight - 16.0);
        float beamTipY = mix(-20.0, surfTop, uIntro);

        float breath = 1.0 + uPulse * 0.14 * sin(uTime * 2.2) + uPulse * 0.06 * sin(uTime * 5.3);

        // 1. Vertical laser beam with bell-shaped liquid-light flare approaching top edge
        float distToTop = max(0.0, beamTipY - fragPx.y);
        float approach = exp(-distToTop / 120.0);
        float bellWidth = mix(uBeamWidth, surfW * 0.48 * uSpread, pow(approach, 2.4));

        float dxBeam = abs(fragPx.x - beamPxX);
        float aboveSurface = 1.0 - smoothstep(beamTipY - 2.0, beamTipY + 4.0, fragPx.y);
        float beamCore = exp(-pow(dxBeam / max(1.0, uBeamWidth * 0.55), 2.0)) * aboveSurface;
        float bellFlare = exp(-pow(dxBeam / max(1.0, bellWidth), 2.0)) * approach * aboveSurface;
        float beamHaze = exp(-dxBeam / max(28.0, 72.0 * uSpread)) * aboveSurface;

        // Subtle plasma turbulence inside the vertical beam & upper smoke
        float beamFlow = fbm(vec2(fragPx.x * 0.035, fragPx.y * 0.014 - uTime * 2.6 + uSeed * 7.0));
        float beamVal = (beamCore * 1.65 + bellFlare * 1.15 + beamHaze * 0.28) * (0.86 + 0.28 * beamFlow) * breath;

        // 2. Impact flare & bright sheet across top edge of surface
        float impactDist = length(vec2((fragPx.x - beamPxX) / max(30.0, surfW * 0.36 * uSpread), (fragPx.y - beamTipY) / 26.0));
        float flareCore = exp(-impactDist * impactDist * 1.8) * uIntro * uFlare;
        float flareWide = exp(-abs(fragPx.x - beamPxX) / max(60.0, surfW * 0.58 * uSpread)) * exp(-abs(fragPx.y - beamTipY) / 34.0) * uIntro * uFlare;

        // 3. Card perimeter SDF & exterior mask (keeps card interior dark & readable)
        vec2 boxCenter = vec2(surfCenterX, surfTop + surfH * 0.5);
        vec2 halfSize = vec2(surfW * 0.5, surfH * 0.5);
        float r = min(uSurfaceRadius, min(halfSize.x, halfSize.y));
        float boxDist = sdRoundedBox(fragPx - boxCenter, halfSize, r);
        float outsideCard = smoothstep(-2.0, 2.5, boxDist);

        // Crisp white-orange rim hugging the top edge & top corners
        float topProximity = exp(-max(fragPx.y - surfTop, -24.0) / 28.0) * step(surfTop - 28.0, fragPx.y);
        float horizSpread = exp(-abs(fragPx.x - beamPxX) / max(80.0, surfW * 0.68 * uSpread));
        float rimGlow = exp(-abs(boxDist) / 3.2) * (topProximity * 1.25 + 0.15) * horizSpread * uIntro;
        float outerAura = exp(-max(boxDist, 0.0) / 38.0) * outsideCard;

        // 4. Both-sides waterfall spill pouring down from left & right corners outside the card
        float fallY = max(0.0, fragPx.y - surfTop);
        float belowTop = smoothstep(surfTop - 10.0, surfTop + 14.0, fragPx.y);
        float fallFade = exp(-fallY / max(80.0, surfH * 0.92 * uSpill));
        float sideFan = fallY * 0.085;

        float leftEdgeDist = max(0.0, surfLeft - fragPx.x);
        float rightEdgeDist = max(0.0, fragPx.x - surfRight);
        float leftSheet = exp(-pow(max(0.0, leftEdgeDist - sideFan * 0.35) / (26.0 + sideFan), 2.0)) * step(fragPx.x, surfLeft + 8.0);
        float rightSheet = exp(-pow(max(0.0, rightEdgeDist - sideFan * 0.35) / (26.0 + sideFan), 2.0)) * step(surfRight - 8.0, fragPx.x);

        float waterfallNoise = fbm(vec2(fragPx.x * 0.032, fragPx.y * 0.012 - uTime * 1.9 + uSeed * 3.0));
        float streakLines = 0.72 + 0.45 * sin(fragPx.x * 0.35 + waterfallNoise * 4.0);
        float sideSpill = (leftSheet + rightSheet) * belowTop * fallFade * outsideCard * (0.75 + 0.45 * waterfallNoise) * streakLines * 1.35 * uIntro * uSpill;

        float topSpill = exp(-abs(boxDist) / 9.0) * horizSpread * topProximity * (0.8 + 0.4 * waterfallNoise) * uIntro;

        // 5. Fine vertical/radial splash streaks
        vec2 splashVec = fragPx - vec2(beamPxX, beamTipY);
        float splashAngle = atan(splashVec.y, splashVec.x);
        float streakNoise = pow(max(0.0, sin(splashAngle * 18.0 + uTime * 2.5 + uSeed * 5.0) * 0.5 + 0.5), 4.0);
        float streakMask = exp(-length(splashVec) / (150.0 * uSpread)) * step(-45.0, splashVec.y) * step(splashVec.y, 40.0);
        float streakVal = streakNoise * streakMask * 0.6 * uStreaks * uIntro * outsideCard;

        // 6. Volumetric FBM smoke/fog around upper beam & corners
        vec2 fogUv = vec2(fragPx.x * 0.0045, fragPx.y * 0.0045 - uTime * 0.14) + vec2(uSeed * 3.1, uSeed * 1.7);
        float fogSample = fbm(fogUv);
        float fogEnvelope = (beamHaze * 0.9 + outerAura * horizSpread * 0.85 + flareWide * 0.45) * outsideCard;
        float fogVal = fogSample * fogEnvelope * 0.78 * uFog;

        // 7. Rising golden-orange sparkling dust particles
        float dustVal = 0.0;
        if (uDust > 0.01) {
          vec2 dustGrid = vec2(fragPx.x * 0.042, (fragPx.y + uTime * 48.0) * 0.042);
          vec2 cell = floor(dustGrid);
          vec2 local = fract(dustGrid) - 0.5;
          float rnd = hash21(cell + uSeed * 13.7);
          if (rnd > 0.74) {
            vec2 offset = vec2(hash21(cell + 1.3) - 0.5, hash21(cell + 7.9) - 0.5) * 0.6;
            float d = length(local - offset);
            float twinkle = 0.55 + 0.45 * sin(uTime * 6.0 + rnd * 40.0);
            float spark = smoothstep(0.18, 0.02, d) * twinkle;
            float nearBeamOrEdge = clamp(beamHaze * 1.4 + outerAura * horizSpread * 1.5 + sideSpill, 0.0, 1.0);
            dustVal = spark * nearBeamOrEdge * 0.95 * uDust * outsideCard;
          }
        }

        // 8. Interactive cursor lens brightening fog & sparks
        float cursorDist = length(fragPx - vec2(uMouse.x * uResolution.x, (1.0 - uMouse.y) * uResolution.y));
        float cursorLens = exp(-cursorDist * cursorDist / max(1.0, uRevealRadius * uRevealRadius * 0.65)) * uMouse.z;
        fogVal += fogSample * cursorLens * 0.35 * uFog * outsideCard;

        // 9. Subtle halftone dot-grid texture
        float dotPattern = 1.0;
        if (uDots > 0.01) {
          vec2 dotCell = fract(fragPx / 6.0) - 0.5;
          float dotMask = smoothstep(0.32, 0.14, length(dotCell));
          dotPattern = mix(1.0, 0.85 + 0.25 * dotMask, uDots);
        }

        // Combine energy outside card + crisp rim, and prevent light from bleeding past card's right gap
        float rightBleedGuard = smoothstep(surfRight + 36.0, surfRight + 4.0, fragPx.x);
        float interiorMask = max(outsideCard, exp(-abs(boxDist) / 3.5));
        float totalEnergy = ((beamVal + flareCore * 1.5 + flareWide * 0.85 + topSpill) * interiorMask + rimGlow * 1.25 + sideSpill + streakVal + fogVal + dustVal) * rightBleedGuard * uIntensity * dotPattern;

        // Map through 16-tone HSV palette
        float palettePos = clamp(1.0 - totalEnergy * 0.52, 0.0, 1.0);
        vec3 col = samplePalette(palettePos) * totalEnergy;

        // White-hot core highlight inside beam, impact center, and top rim
        float whiteHot = clamp((beamCore * 0.85 + flareCore * 1.15 + rimGlow * 0.9) * uIntensity * interiorMask, 0.0, 1.0);
        col += vec3(1.0, 0.94, 0.84) * whiteHot * 0.72;

        // Optional background UI reveal around cursor
        if (uHasReveal > 0.5 && cursorLens > 0.01) {
          vec2 revUv = vec2(vUv.x, 1.0 - vUv.y);
          vec3 revCol = texture(uRevealTex, revUv).rgb;
          col = mix(col, max(col, revCol * 1.15), cursorLens * uRevealOpacity);
        }

        if (uDarkTheme < 0.5) {
          col = clamp(col, 0.0, 1.0);
        }

        float alpha = clamp(max(col.r, max(col.g, col.b)) * 1.05, 0.0, 1.0);
        fragColor = vec4(col, alpha);
      }
    `;

    // Note: fix minor GLSL typo `spreadFactor` if unused — let's keep shader clean!
    const cleanFragSource = fragmentShaderSource.replace(
      "vec2 impactDelta = vec2((fragPx.x - beamPxX) / max(1.0, spreadFactor), fragPx.y - beamTipY);",
      ""
    );

    function compileShader(
      ctx: WebGL2RenderingContext,
      type: number,
      source: string
    ): WebGLShader | null {
      const sh = ctx.createShader(type);
      if (!sh) return null;
      ctx.shaderSource(sh, source);
      ctx.compileShader(sh);
      return sh;
    }

    function initGL(): boolean {
      if (!canvas) return false;
      const context = canvas.getContext("webgl2", {
        alpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        powerPreference: "high-performance",
      });
      if (!context) return false;
      gl = context;

      const vs = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, cleanFragSource);
      if (!vs || !fs) return false;

      const prog = gl.createProgram();
      if (!prog) return false;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      program = prog;

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );
      const loc = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      revealTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, revealTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([0, 0, 0, 0])
      );

      if (revealImage) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (!gl || !revealTex) return;
          gl.bindTexture(gl.TEXTURE_2D, revealTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          hasRevealTex = true;
        };
        img.src = revealImage;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }

    function updateSize() {
      if (!canvas || !container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(container.clientWidth * dpr));
      const h = Math.max(1, Math.floor(container.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    function disposeGL() {
      if (!gl) return;
      if (program) gl.deleteProgram(program);
      if (vbo) gl.deleteBuffer(vbo);
      if (vao) gl.deleteVertexArray(vao);
      if (revealTex) gl.deleteTexture(revealTex);
      program = null;
      vbo = null;
      vao = null;
      revealTex = null;
      gl = null;
    }

    if (!initGL()) return;
    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseInteraction || !container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1.0 - (e.clientY - rect.top) / rect.height;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        targetMouseX = Math.max(0, Math.min(1, nx));
        targetMouseY = Math.max(0, Math.min(1, ny));
        targetMouseActive = 1;
      } else {
        targetMouseActive = 0;
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
    };

    const onContextRestored = () => {
      isContextLost = false;
      disposeGL();
      initGL();
      updateSize();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (paused || !isVisible || isContextLost || !gl || !program || !vao || !canvas) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      simTime += dt * (prefersReducedMotion ? 0 : speed);

      // Spring physics for intro drop
      if (introPos < 0.999) {
        const forceIntro = (1 - introPos) * 88;
        introVel = (introVel + forceIntro * dt) * Math.exp(-12 * dt);
        introPos = Math.min(1, introPos + introVel * dt);
      } else {
        introPos = 1;
      }

      // Spring physics for cursor lens
      const stiff = 120;
      const damp = 16;
      mouseVelX = (mouseVelX + (targetMouseX - mouseX) * stiff * dt) * Math.exp(-damp * dt);
      mouseVelY = (mouseVelY + (targetMouseY - mouseY) * stiff * dt) * Math.exp(-damp * dt);
      mouseX += mouseVelX * dt;
      mouseY += mouseVelY * dt;
      mouseActive += (targetMouseActive - mouseActive) * Math.min(1, dt * 8);

      updateSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.width;
      const ch = canvas.height;

      // Compute surfaceRef bounding box relative to container (in canvas pixels)
      const contRect = container.getBoundingClientRect();
      let surfLeft = cw * 0.06;
      let surfTop = ch * surfaceLevel;
      let surfW = cw * 0.88;
      let surfH = ch * 0.65;
      let surfRadius = 24 * dpr;

      const surfEl = surfaceRef?.current;
      if (surfEl) {
        const sRect = surfEl.getBoundingClientRect();
        surfLeft = (sRect.left - contRect.left) * dpr;
        surfTop = (sRect.top - contRect.top) * dpr;
        surfW = sRect.width * dpr;
        surfH = sRect.height * dpr;
        const cs = window.getComputedStyle(surfEl);
        const br = parseFloat(cs.borderTopLeftRadius || "24");
        if (!Number.isNaN(br)) surfRadius = br * dpr;
      }

      gl.viewport(0, 0, cw, ch);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      const u = (name: string) => gl!.getUniformLocation(program!, name);
      gl.uniform2f(u("uResolution"), cw, ch);
      gl.uniform1f(u("uTime"), simTime);
      gl.uniform1f(u("uIntro"), introPos);
      gl.uniform1f(u("uBeamX"), beamPosition);
      gl.uniform1f(u("uBeamWidth"), beamWidth * dpr * 10.0);
      gl.uniform1f(u("uIntensity"), intensity);
      gl.uniform4f(u("uSurfaceRect"), surfLeft, surfTop, surfW, surfH);
      gl.uniform1f(u("uSurfaceRadius"), surfRadius);
      gl.uniform1f(u("uFlare"), flare);
      gl.uniform1f(u("uSpread"), spread);
      gl.uniform1f(u("uSpill"), spill);
      gl.uniform1f(u("uFog"), fog);
      gl.uniform1f(u("uSeed"), seed);
      gl.uniform1f(u("uDust"), dust);
      gl.uniform1f(u("uStreaks"), streaks);
      gl.uniform1f(u("uDots"), dots);
      gl.uniform1f(u("uPulse"), pulse);
      gl.uniform1f(u("uDarkTheme"), theme === "dark" ? 1.0 : 0.0);
      gl.uniform3fv(u("uTints"), tintsRef.current);
      gl.uniform3f(u("uMouse"), mouseX, mouseY, mouseActive);
      gl.uniform1f(u("uHasReveal"), hasRevealTex ? 1.0 : 0.0);
      gl.uniform1f(u("uRevealRadius"), revealRadius * dpr);
      gl.uniform1f(u("uRevealOpacity"), revealOpacity);

      if (revealTex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, revealTex);
        gl.uniform1i(u("uRevealTex"), 0);
      }

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      disposeGL();
    };
  }, [
    beamPosition,
    beamWidth,
    dots,
    dust,
    flare,
    fog,
    intensity,
    intro,
    mouseInteraction,
    paused,
    pulse,
    revealImage,
    revealOpacity,
    revealRadius,
    seed,
    speed,
    spill,
    spread,
    streaks,
    surfaceLevel,
    surfaceRef,
    theme,
  ]);

  return (
    <div
      ref={containerRef}
      className={`laser-flow ${className}`}
      style={{ zIndex }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="laser-flow-canvas" />
    </div>
  );
}
