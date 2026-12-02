"use client";

import React, { useEffect, useRef } from "react";
import "./SplashCursor.css";

export interface SplashCursorProps {
  rainbow?: boolean;
  colors?: string[];
  theme?: "dark" | "light";
  size?: number;
  force?: number;
  swirl?: number;
  trail?: number;
  clickSplash?: boolean;
  colorSpeed?: number;
  intensity?: number;
  momentum?: number;
  shading?: number;
  glow?: number;
  quality?: "low" | "medium" | "high";
  intro?: boolean;
  contained?: boolean;
  zIndex?: number;
}

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

interface PointerState {
  id: number;
  texcoordX: number;
  texcoordY: number;
  prevTexcoordX: number;
  prevTexcoordY: number;
  deltaX: number;
  deltaY: number;
  down: boolean;
  moved: boolean;
  color: [number, number, number];
}

function hexToRgbNormalized(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.7176, 0.2784, 0.1216]; // #B7471F
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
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

function lerpColor(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export default function SplashCursor({
  rainbow = false,
  colors = ["#B7471F", "#E86A33", "#FF8C42"],
  theme = "dark",
  size = 0.85,
  force = 1,
  swirl = 3,
  trail = 0.9,
  clickSplash = true,
  colorSpeed = 0.8,
  intensity = 0.9,
  momentum = 1,
  shading = 1,
  glow = 0.2,
  quality = "high",
  intro = true,
  contained = false,
  zIndex = 50,
}: SplashCursorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const paletteRgb = (colors.length > 0 ? colors : ["#B7471F", "#E86A33", "#FF8C42"]).map(
      hexToRgbNormalized
    );
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const qualityMap = {
      low: { simRes: 96, dyeRes: 512, bloomRes: 128, pressureIters: 12 },
      medium: { simRes: 128, dyeRes: 768, bloomRes: 192, pressureIters: 16 },
      high: { simRes: 160, dyeRes: 1024, bloomRes: 256, pressureIters: 20 },
    } as const;
    const q = qualityMap[quality] ?? qualityMap.high;

    const splatRadiusBase = 0.0022 * Math.max(0.25, size);
    const forceMultiplier = 5200 * Math.max(0.1, force);
    const dyeDissipation = Math.max(0.2, 3.6 - trail * 2.8);
    const velDissipation = Math.max(0.1, 1.4 - momentum * 0.9);
    const vorticityStrength = Math.max(0, swirl * 8);

    let gl: WebGL2RenderingContext | null = null;
    let extHalfFloatLinear: unknown = null;
    let supportLinearFiltering = false;
    let halfFloatTexType = 0;
    let formatRGBA: { internalFormat: number; format: number } | null = null;
    let formatRG: { internalFormat: number; format: number } | null = null;
    let formatR: { internalFormat: number; format: number } | null = null;

    let rafId: number | null = null;
    let isContextLost = false;
    let isSleeping = false;
    let lastActivityTime = performance.now();
    let lastFrameTime = performance.now();
    let colorPhase = 0;
    let introPlayed = false;

    const pointers = new Map<number, PointerState>();

    const getPaletteColor = (phase: number): [number, number, number] => {
      if (rainbow) {
        const rgb = hsvToRgb((phase * 0.15) % 1, 0.85, 1.0);
        return [rgb[0] * intensity, rgb[1] * intensity, rgb[2] * intensity];
      }
      const len = paletteRgb.length;
      if (len === 1) {
        const c = paletteRgb[0];
        return [c[0] * intensity, c[1] * intensity, c[2] * intensity];
      }
      const scaled = ((phase % len) + len) % len;
      const idx = Math.floor(scaled);
      const nextIdx = (idx + 1) % len;
      const frac = scaled - idx;
      const mixed = lerpColor(paletteRgb[idx], paletteRgb[nextIdx], frac);
      return [mixed[0] * intensity, mixed[1] * intensity, mixed[2] * intensity];
    };

    // Shaders
    const baseVertexShader = `#version 300 es
      precision highp float;
      in vec2 aPosition;
      out vec2 vUv;
      out vec2 vL;
      out vec2 vR;
      out vec2 vT;
      out vec2 vB;
      uniform vec2 texelSize;
      void main () {
        vUv = aPosition * 0.5 + 0.5;
        vL = vUv - vec2(texelSize.x, 0.0);
        vR = vUv + vec2(texelSize.x, 0.0);
        vT = vUv + vec2(0.0, texelSize.y);
        vB = vUv - vec2(0.0, texelSize.y);
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const blurVertexShader = `#version 300 es
      precision highp float;
      in vec2 aPosition;
      out vec2 vUv;
      out vec2 vL;
      out vec2 vR;
      uniform vec2 texelSize;
      void main () {
        vUv = aPosition * 0.5 + 0.5;
        float offset = 1.33333333;
        vL = vUv - texelSize * offset;
        vR = vUv + texelSize * offset;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const copyShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      uniform sampler2D uTexture;
      out vec4 outColor;
      void main () {
        outColor = texture(uTexture, vUv);
      }
    `;

    const clearShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      uniform sampler2D uTexture;
      uniform float value;
      out vec4 outColor;
      void main () {
        outColor = value * texture(uTexture, vUv);
      }
    `;

    const splatShader = `#version 300 es
      precision highp float;
      precision highp sampler2D;
      in vec2 vUv;
      uniform sampler2D uTarget;
      uniform float aspectRatio;
      uniform vec3 color;
      uniform vec2 point;
      uniform float radius;
      out vec4 outColor;
      void main () {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        vec3 splat = exp(-dot(p, p) / radius) * color;
        vec3 base = texture(uTarget, vUv).xyz;
        outColor = vec4(base + splat, 1.0);
      }
    `;

    const burstShader = `#version 300 es
      precision highp float;
      precision highp sampler2D;
      in vec2 vUv;
      uniform sampler2D uTarget;
      uniform float aspectRatio;
      uniform vec2 point;
      uniform float radius;
      uniform float strength;
      out vec4 outColor;
      void main () {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        float d2 = dot(p, p);
        float falloff = exp(-d2 / max(radius, 0.00001));
        vec2 dir = length(p) > 0.0001 ? normalize(p) : vec2(0.0);
        vec2 base = texture(uTarget, vUv).xy;
        outColor = vec4(base + dir * falloff * strength, 0.0, 1.0);
      }
    `;

    const crownShader = `#version 300 es
      precision highp float;
      precision highp sampler2D;
      in vec2 vUv;
      uniform sampler2D uTarget;
      uniform float aspectRatio;
      uniform vec2 point;
      uniform float radius;
      uniform vec3 color;
      out vec4 outColor;
      void main () {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        float dist = length(p);
        float angle = atan(p.y, p.x);
        float ringRadius = sqrt(radius) * 1.15;
        float petals = 1.0 + 0.28 * cos(angle * 7.0);
        float ringDist = abs(dist - ringRadius * petals);
        float ring = exp(-(ringDist * ringDist) / max(radius * 0.08, 0.00001));
        float core = exp(-dot(p, p) / max(radius * 0.55, 0.00001));
        vec3 base = texture(uTarget, vUv).xyz;
        outColor = vec4(base + color * (ring * 0.85 + core * 0.65), 1.0);
      }
    `;

    const advectionShader = `#version 300 es
      precision highp float;
      precision highp sampler2D;
      in vec2 vUv;
      uniform sampler2D uVelocity;
      uniform sampler2D uSource;
      uniform vec2 texelSize;
      uniform vec2 dyeTexelSize;
      uniform float dt;
      uniform float dissipation;
      out vec4 outColor;

      vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
        vec2 st = uv / tsize - 0.5;
        vec2 iuv = floor(st);
        vec2 fuv = fract(st);
        vec4 a = texture(sam, (iuv + vec2(0.5, 0.5)) * tsize);
        vec4 b = texture(sam, (iuv + vec2(1.5, 0.5)) * tsize);
        vec4 c = texture(sam, (iuv + vec2(0.5, 1.5)) * tsize);
        vec4 d = texture(sam, (iuv + vec2(1.5, 1.5)) * tsize);
        return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
      }

      void main () {
        #ifdef MANUAL_FILTERING
          vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
          vec4 result = bilerp(uSource, coord, dyeTexelSize);
        #else
          vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
          vec4 result = texture(uSource, coord);
        #endif
        float decay = 1.0 + dissipation * dt;
        outColor = result / decay;
      }
    `;

    const divergenceShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uVelocity;
      out vec4 outColor;
      void main () {
        float L = texture(uVelocity, vL).x;
        float R = texture(uVelocity, vR).x;
        float T = texture(uVelocity, vT).y;
        float B = texture(uVelocity, vB).y;
        vec2 C = texture(uVelocity, vUv).xy;
        if (vL.x < 0.0) { L = -C.x; }
        if (vR.x > 1.0) { R = -C.x; }
        if (vT.y > 1.0) { T = -C.y; }
        if (vB.y < 0.0) { B = -C.y; }
        float div = 0.5 * (R - L + T - B);
        outColor = vec4(div, 0.0, 0.0, 1.0);
      }
    `;

    const curlShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uVelocity;
      out vec4 outColor;
      void main () {
        float L = texture(uVelocity, vL).y;
        float R = texture(uVelocity, vR).y;
        float T = texture(uVelocity, vT).x;
        float B = texture(uVelocity, vB).x;
        float vorticity = R - L - T + B;
        outColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
      }
    `;

    const vorticityShader = `#version 300 es
      precision highp float;
      precision highp sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uVelocity;
      uniform sampler2D uCurl;
      uniform float curl;
      uniform float dt;
      out vec4 outColor;
      void main () {
        float L = texture(uCurl, vL).x;
        float R = texture(uCurl, vR).x;
        float T = texture(uCurl, vT).x;
        float B = texture(uCurl, vB).x;
        float C = texture(uCurl, vUv).x;
        vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
        force /= length(force) + 0.0001;
        force *= curl * C;
        force.y *= -1.0;
        vec2 velocity = texture(uVelocity, vUv).xy;
        velocity += force * dt;
        velocity = min(max(velocity, -1000.0), 1000.0);
        outColor = vec4(velocity, 0.0, 1.0);
      }
    `;

    const pressureShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uPressure;
      uniform sampler2D uDivergence;
      out vec4 outColor;
      void main () {
        float L = texture(uPressure, vL).x;
        float R = texture(uPressure, vR).x;
        float T = texture(uPressure, vT).x;
        float B = texture(uPressure, vB).x;
        float divergence = texture(uDivergence, vUv).x;
        float pressure = (L + R + B + T - divergence) * 0.25;
        outColor = vec4(pressure, 0.0, 0.0, 1.0);
      }
    `;

    const gradientShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uPressure;
      uniform sampler2D uVelocity;
      out vec4 outColor;
      void main () {
        float L = texture(uPressure, vL).x;
        float R = texture(uPressure, vR).x;
        float T = texture(uPressure, vT).x;
        float B = texture(uPressure, vB).x;
        vec2 velocity = texture(uVelocity, vUv).xy;
        velocity.xy -= vec2(R - L, T - B);
        outColor = vec4(velocity, 0.0, 1.0);
      }
    `;

    const prefilterShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      uniform sampler2D uTexture;
      uniform float threshold;
      out vec4 outColor;
      void main () {
        vec3 c = texture(uTexture, vUv).rgb;
        float br = max(c.r, max(c.g, c.b));
        float rq = clamp(br - threshold, 0.0, 1.0);
        c *= rq / max(br, 0.0001);
        outColor = vec4(c, 1.0);
      }
    `;

    const blurShader = `#version 300 es
      precision mediump float;
      precision mediump sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      uniform sampler2D uTexture;
      out vec4 outColor;
      void main () {
        vec4 sum = texture(uTexture, vUv) * 0.29411764;
        sum += texture(uTexture, vL) * 0.35294117;
        sum += texture(uTexture, vR) * 0.35294117;
        outColor = sum;
      }
    `;

    const displayShader = `#version 300 es
      precision highp float;
      precision highp sampler2D;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uTexture;
      uniform sampler2D uBloom;
      uniform float uShading;
      uniform float uGlow;
      uniform float uDarkTheme;
      out vec4 outColor;
      void main () {
        vec3 c = texture(uTexture, vUv).rgb;
        if (uShading > 0.0) {
          vec3 lc = texture(uTexture, vL).rgb;
          vec3 rc = texture(uTexture, vR).rgb;
          vec3 tc = texture(uTexture, vT).rgb;
          vec3 bc = texture(uTexture, vB).rgb;
          float dx = length(rc) - length(lc);
          float dy = length(tc) - length(bc);
          vec3 n = normalize(vec3(dx, dy, 0.018));
          vec3 l = normalize(vec3(0.35, 0.55, 1.0));
          float diffuse = clamp(dot(n, l) + 0.65, 0.55, 1.35);
          c *= mix(1.0, diffuse, uShading);
        }
        vec3 bloom = texture(uBloom, vUv).rgb * uGlow;
        c += bloom;
        if (uDarkTheme < 0.5) {
          c = clamp(c, 0.0, 1.0);
        }
        float alpha = clamp(max(c.r, max(c.g, c.b)) * 0.72, 0.0, 0.75);
        outColor = vec4(c, alpha);
      }
    `;

    function compileShader(
      ctx: WebGL2RenderingContext,
      type: number,
      source: string,
      keywords?: string[]
    ): WebGLShader | null {
      const prefix = keywords?.length
        ? keywords.map((k) => `#define ${k}`).join("\n") + "\n"
        : "";
      const finalSource = source.replace("#version 300 es", `#version 300 es\n${prefix}`);
      const shader = ctx.createShader(type);
      if (!shader) return null;
      ctx.shaderSource(shader, finalSource);
      ctx.compileShader(shader);
      return shader;
    }

    function createProgram(
      ctx: WebGL2RenderingContext,
      vsSource: string,
      fsSource: string,
      keywords?: string[]
    ) {
      const vs = compileShader(ctx, ctx.VERTEX_SHADER, vsSource);
      const fs = compileShader(ctx, ctx.FRAGMENT_SHADER, fsSource, keywords);
      const program = ctx.createProgram();
      if (!program || !vs || !fs) return null;
      ctx.attachShader(program, vs);
      ctx.attachShader(program, fs);
      ctx.linkProgram(program);

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const uniformCount = ctx.getProgramParameter(program, ctx.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < uniformCount; i++) {
        const info = ctx.getActiveUniform(program, i);
        if (info) {
          uniforms[info.name] = ctx.getUniformLocation(program, info.name);
        }
      }

      return {
        program,
        uniforms,
        bind() {
          ctx.useProgram(program);
        },
      };
    }

    function getSupportedFormat(
      ctx: WebGL2RenderingContext,
      internalFormat: number,
      format: number,
      type: number
    ): { internalFormat: number; format: number } | null {
      const texture = ctx.createTexture();
      if (!texture) return null;
      ctx.bindTexture(ctx.TEXTURE_2D, texture);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.NEAREST);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.NEAREST);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

      const fbo = ctx.createFramebuffer();
      if (!fbo) {
        ctx.deleteTexture(texture);
        return null;
      }
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
      ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, texture, 0);
      const status = ctx.checkFramebufferStatus(ctx.FRAMEBUFFER);
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
      ctx.deleteFramebuffer(fbo);
      ctx.deleteTexture(texture);

      if (status === ctx.FRAMEBUFFER_COMPLETE) {
        return { internalFormat, format };
      }
      return null;
    }

    // Engine state recreated on init / context restore
    let blit: ((target: FBO | null) => void) | null = null;
    let copyProg: ReturnType<typeof createProgram> = null;
    let clearProg: ReturnType<typeof createProgram> = null;
    let splatProg: ReturnType<typeof createProgram> = null;
    let burstProg: ReturnType<typeof createProgram> = null;
    let crownProg: ReturnType<typeof createProgram> = null;
    let advectionProg: ReturnType<typeof createProgram> = null;
    let divergenceProg: ReturnType<typeof createProgram> = null;
    let curlProg: ReturnType<typeof createProgram> = null;
    let vorticityProg: ReturnType<typeof createProgram> = null;
    let pressureProg: ReturnType<typeof createProgram> = null;
    let gradientProg: ReturnType<typeof createProgram> = null;
    let prefilterProg: ReturnType<typeof createProgram> = null;
    let blurProg: ReturnType<typeof createProgram> = null;
    let displayProg: ReturnType<typeof createProgram> = null;

    let dye: DoubleFBO | null = null;
    let velocity: DoubleFBO | null = null;
    let divergence: FBO | null = null;
    let curl: FBO | null = null;
    let pressure: DoubleFBO | null = null;
    let bloom: FBO | null = null;
    let bloomPingPong: FBO | null = null;

    function createFBO(
      ctx: WebGL2RenderingContext,
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      filter: number
    ): FBO {
      ctx.activeTexture(ctx.TEXTURE0);
      const texture = ctx.createTexture()!;
      ctx.bindTexture(ctx.TEXTURE_2D, texture);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, filter);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, filter);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

      const fbo = ctx.createFramebuffer()!;
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
      ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, texture, 0);
      ctx.viewport(0, 0, w, h);
      ctx.clear(ctx.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1.0 / w,
        texelSizeY: 1.0 / h,
        attach(id: number) {
          ctx.activeTexture(ctx.TEXTURE0 + id);
          ctx.bindTexture(ctx.TEXTURE_2D, texture);
          return id;
        },
      };
    }

    function createDoubleFBO(
      ctx: WebGL2RenderingContext,
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      filter: number
    ): DoubleFBO {
      let fbo1 = createFBO(ctx, w, h, internalFormat, format, type, filter);
      let fbo2 = createFBO(ctx, w, h, internalFormat, format, type, filter);
      return {
        width: w,
        height: h,
        texelSizeX: fbo1.texelSizeX,
        texelSizeY: fbo1.texelSizeY,
        get read() {
          return fbo1;
        },
        set read(val) {
          fbo1 = val;
        },
        get write() {
          return fbo2;
        },
        set write(val) {
          fbo2 = val;
        },
        swap() {
          const temp = fbo1;
          fbo1 = fbo2;
          fbo2 = temp;
        },
      };
    }

    function getResolution(ctx: WebGL2RenderingContext, resolution: number) {
      let aspectRatio = ctx.drawingBufferWidth / Math.max(1, ctx.drawingBufferHeight);
      if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;
      const min = Math.round(resolution);
      const max = Math.round(resolution * aspectRatio);
      if (ctx.drawingBufferWidth > ctx.drawingBufferHeight) {
        return { width: max, height: min };
      }
      return { width: min, height: max };
    }

    function initFramebuffers(ctx: WebGL2RenderingContext) {
      if (!formatRGBA || !formatRG || !formatR) return;
      const simRes = getResolution(ctx, q.simRes);
      const dyeRes = getResolution(ctx, q.dyeRes);
      const bloomRes = getResolution(ctx, q.bloomRes);
      const filtering = supportLinearFiltering ? ctx.LINEAR : ctx.NEAREST;

      dye = createDoubleFBO(
        ctx,
        dyeRes.width,
        dyeRes.height,
        formatRGBA.internalFormat,
        formatRGBA.format,
        halfFloatTexType,
        filtering
      );
      velocity = createDoubleFBO(
        ctx,
        simRes.width,
        simRes.height,
        formatRG.internalFormat,
        formatRG.format,
        halfFloatTexType,
        filtering
      );
      divergence = createFBO(
        ctx,
        simRes.width,
        simRes.height,
        formatR.internalFormat,
        formatR.format,
        halfFloatTexType,
        ctx.NEAREST
      );
      curl = createFBO(
        ctx,
        simRes.width,
        simRes.height,
        formatR.internalFormat,
        formatR.format,
        halfFloatTexType,
        ctx.NEAREST
      );
      pressure = createDoubleFBO(
        ctx,
        simRes.width,
        simRes.height,
        formatR.internalFormat,
        formatR.format,
        halfFloatTexType,
        ctx.NEAREST
      );
      bloom = createFBO(
        ctx,
        bloomRes.width,
        bloomRes.height,
        formatRGBA.internalFormat,
        formatRGBA.format,
        halfFloatTexType,
        filtering
      );
      bloomPingPong = createFBO(
        ctx,
        bloomRes.width,
        bloomRes.height,
        formatRGBA.internalFormat,
        formatRGBA.format,
        halfFloatTexType,
        filtering
      );
    }

    function initWebGL(): boolean {
      if (!canvas) return false;
      const params: WebGLContextAttributes = {
        alpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance",
      };
      const context = canvas.getContext("webgl2", params);
      if (!context) return false;
      gl = context;

      gl.getExtension("EXT_color_buffer_float");
      gl.getExtension("EXT_color_buffer_half_float");
      gl.getExtension("KHR_parallel_shader_compile");
      extHalfFloatLinear = gl.getExtension("OES_texture_half_float_linear");
      supportLinearFiltering = Boolean(
        extHalfFloatLinear || gl.getExtension("OES_texture_float_linear")
      );
      halfFloatTexType = gl.HALF_FLOAT;

      formatRGBA =
        getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, halfFloatTexType) ??
        getSupportedFormat(gl, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE);
      formatRG =
        getSupportedFormat(gl, gl.RG16F, gl.RG, halfFloatTexType) ?? formatRGBA;
      formatR =
        getSupportedFormat(gl, gl.R16F, gl.RED, halfFloatTexType) ?? formatRGBA;

      if (!formatRGBA || !formatRG || !formatR) return false;

      gl.clearColor(0.0, 0.0, 0.0, 0.0);

      const quadBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
        gl.STATIC_DRAW
      );
      const indexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(
        gl.ELEMENT_ARRAY_BUFFER,
        new Uint16Array([0, 1, 2, 0, 2, 3]),
        gl.STATIC_DRAW
      );
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(0);

      blit = (target: FBO | null) => {
        if (!gl) return;
        if (target === null) {
          gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        } else {
          gl.viewport(0, 0, target.width, target.height);
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        }
        gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
      };

      const advKeywords = supportLinearFiltering ? undefined : ["MANUAL_FILTERING"];
      copyProg = createProgram(gl, baseVertexShader, copyShader);
      clearProg = createProgram(gl, baseVertexShader, clearShader);
      splatProg = createProgram(gl, baseVertexShader, splatShader);
      burstProg = createProgram(gl, baseVertexShader, burstShader);
      crownProg = createProgram(gl, baseVertexShader, crownShader);
      advectionProg = createProgram(gl, baseVertexShader, advectionShader, advKeywords);
      divergenceProg = createProgram(gl, baseVertexShader, divergenceShader);
      curlProg = createProgram(gl, baseVertexShader, curlShader);
      vorticityProg = createProgram(gl, baseVertexShader, vorticityShader);
      pressureProg = createProgram(gl, baseVertexShader, pressureShader);
      gradientProg = createProgram(gl, baseVertexShader, gradientShader);
      prefilterProg = createProgram(gl, baseVertexShader, prefilterShader);
      blurProg = createProgram(gl, blurVertexShader, blurShader);
      displayProg = createProgram(gl, baseVertexShader, displayShader);

      resizeCanvas();
      initFramebuffers(gl);
      return true;
    }

    function resizeCanvas() {
      if (!canvas || !container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(container.clientWidth * dpr));
      const height = Math.max(1, Math.floor(container.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        if (gl) initFramebuffers(gl);
      }
    }

    function correctRadius(radius: number) {
      if (!canvas) return radius;
      const aspectRatio = canvas.width / Math.max(1, canvas.height);
      return aspectRatio > 1 ? radius * aspectRatio : radius;
    }

    function splat(
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: [number, number, number]
    ) {
      if (!gl || !velocity || !dye || !splatProg || !blit || !canvas) return;
      const aspect = canvas.width / Math.max(1, canvas.height);

      splatProg.bind();
      gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(splatProg.uniforms.point, x, y);
      gl.uniform3f(splatProg.uniforms.color, dx, dy, 0.0);
      gl.uniform1f(splatProg.uniforms.radius, correctRadius(splatRadiusBase));
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(splatProg.uniforms.color, color[0], color[1], color[2]);
      blit(dye.write);
      dye.swap();
    }

    function triggerClickSplash(x: number, y: number, color: [number, number, number]) {
      if (!gl || !velocity || !dye || !burstProg || !crownProg || !blit || !canvas) return;
      const aspect = canvas.width / Math.max(1, canvas.height);
      const splashRadius = correctRadius(splatRadiusBase * 2.4);

      burstProg.bind();
      gl.uniform1i(burstProg.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(burstProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(burstProg.uniforms.point, x, y);
      gl.uniform1f(burstProg.uniforms.radius, splashRadius * 1.6);
      gl.uniform1f(burstProg.uniforms.strength, 180.0 * Math.max(0.2, force));
      blit(velocity.write);
      velocity.swap();

      crownProg.bind();
      gl.uniform1i(crownProg.uniforms.uTarget, dye.read.attach(0));
      gl.uniform1f(crownProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(crownProg.uniforms.point, x, y);
      gl.uniform1f(crownProg.uniforms.radius, splashRadius);
      gl.uniform3f(
        crownProg.uniforms.color,
        color[0] * 0.85,
        color[1] * 0.85,
        color[2] * 0.85
      );
      blit(dye.write);
      dye.swap();
    }

    function step(dt: number) {
      if (
        !gl ||
        !velocity ||
        !dye ||
        !curl ||
        !divergence ||
        !pressure ||
        !blit ||
        !curlProg ||
        !vorticityProg ||
        !divergenceProg ||
        !clearProg ||
        !pressureProg ||
        !gradientProg ||
        !advectionProg
      ) {
        return;
      }

      gl.disable(gl.BLEND);

      // Curl
      curlProg.bind();
      gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl);

      // Vorticity
      vorticityProg.bind();
      gl.uniform2f(vorticityProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vorticityProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vorticityProg.uniforms.uCurl, curl.attach(1));
      gl.uniform1f(vorticityProg.uniforms.curl, vorticityStrength);
      gl.uniform1f(vorticityProg.uniforms.dt, dt);
      blit(velocity.write);
      velocity.swap();

      // Divergence
      divergenceProg.bind();
      gl.uniform2f(divergenceProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divergenceProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence);

      // Clear pressure
      clearProg.bind();
      gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
      gl.uniform1f(clearProg.uniforms.value, 0.8);
      blit(pressure.write);
      pressure.swap();

      // Pressure Jacobi iterations
      pressureProg.bind();
      gl.uniform2f(pressureProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressureProg.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < q.pressureIters; i++) {
        gl.uniform1i(pressureProg.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      // Gradient subtract
      gradientProg.bind();
      gl.uniform2f(gradientProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradientProg.uniforms.uPressure, pressure.read.attach(0));
      gl.uniform1i(gradientProg.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      // Advect velocity
      advectionProg.bind();
      gl.uniform2f(advectionProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform2f(advectionProg.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
      const velocityId = velocity.read.attach(0);
      gl.uniform1i(advectionProg.uniforms.uVelocity, velocityId);
      gl.uniform1i(advectionProg.uniforms.uSource, velocityId);
      gl.uniform1f(advectionProg.uniforms.dt, dt);
      gl.uniform1f(advectionProg.uniforms.dissipation, velDissipation);
      blit(velocity.write);
      velocity.swap();

      // Advect dye
      gl.uniform2f(advectionProg.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
      gl.uniform1i(advectionProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectionProg.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectionProg.uniforms.dissipation, dyeDissipation);
      blit(dye.write);
      dye.swap();
    }

    function render() {
      if (
        !gl ||
        !dye ||
        !bloom ||
        !bloomPingPong ||
        !prefilterProg ||
        !blurProg ||
        !displayProg ||
        !blit
      ) {
        return;
      }

      if (glow > 0) {
        prefilterProg.bind();
        gl.uniform1i(prefilterProg.uniforms.uTexture, dye.read.attach(0));
        gl.uniform1f(prefilterProg.uniforms.threshold, 0.15);
        blit(bloom);

        blurProg.bind();
        gl.uniform2f(blurProg.uniforms.texelSize, bloom.texelSizeX, 0.0);
        gl.uniform1i(blurProg.uniforms.uTexture, bloom.attach(0));
        blit(bloomPingPong);

        gl.uniform2f(blurProg.uniforms.texelSize, 0.0, bloom.texelSizeY);
        gl.uniform1i(blurProg.uniforms.uTexture, bloomPingPong.attach(0));
        blit(bloom);
      }

      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.BLEND);

      displayProg.bind();
      gl.uniform2f(displayProg.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
      gl.uniform1i(displayProg.uniforms.uTexture, dye.read.attach(0));
      gl.uniform1i(displayProg.uniforms.uBloom, bloom.attach(1));
      gl.uniform1f(displayProg.uniforms.uShading, shading);
      gl.uniform1f(displayProg.uniforms.uGlow, glow);
      gl.uniform1f(displayProg.uniforms.uDarkTheme, theme === "dark" ? 1.0 : 0.0);
      blit(null);
    }

    function wake() {
      lastActivityTime = performance.now();
      if (isSleeping && !isContextLost) {
        isSleeping = false;
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    }

    function loop(now: number) {
      if (isContextLost) return;
      const dt = Math.min((now - lastFrameTime) / 1000, 0.033);
      lastFrameTime = now;
      colorPhase += dt * colorSpeed;

      resizeCanvas();

      pointers.forEach((p) => {
        if (p.moved) {
          p.moved = false;
          splat(
            p.texcoordX,
            p.texcoordY,
            p.deltaX * forceMultiplier,
            p.deltaY * forceMultiplier,
            p.color
          );
        }
      });

      step(dt);
      render();

      // Sleep when idle for > 2.8s so GPU rests when cursor is stationary
      if (now - lastActivityTime > 2800) {
        if (gl) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        isSleeping = true;
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(loop);
    }

    function getNormalizedCoords(clientX: number, clientY: number) {
      if (!canvas) return { x: 0.5, y: 0.5, inside: false };
      const rect = canvas.getBoundingClientRect();
      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;
      const x = (clientX - rect.left) / Math.max(1, rect.width);
      const y = 1.0 - (clientY - rect.top) / Math.max(1, rect.height);
      return { x, y, inside };
    }

    function updatePointer(id: number, clientX: number, clientY: number, isDown: boolean) {
      const { x, y, inside } = getNormalizedCoords(clientX, clientY);
      if (contained && !inside) return;

      let p = pointers.get(id);
      if (!p) {
        p = {
          id,
          texcoordX: x,
          texcoordY: y,
          prevTexcoordX: x,
          prevTexcoordY: y,
          deltaX: 0,
          deltaY: 0,
          down: isDown,
          moved: false,
          color: getPaletteColor(colorPhase),
        };
        pointers.set(id, p);
      }

      p.prevTexcoordX = p.texcoordX;
      p.prevTexcoordY = p.texcoordY;
      p.texcoordX = x;
      p.texcoordY = y;
      p.deltaX = p.texcoordX - p.prevTexcoordX;
      p.deltaY = p.texcoordY - p.prevTexcoordY;
      p.down = isDown;
      p.moved = Math.abs(p.deltaX) > 0.0001 || Math.abs(p.deltaY) > 0.0001;
      p.color = getPaletteColor(colorPhase + id * 0.35);

      if (p.moved) {
        wake();
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.pointerId, e.clientX, e.clientY, e.buttons > 0);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.pointerId, e.clientX, e.clientY, true);
      if (clickSplash) {
        const { x, y, inside } = getNormalizedCoords(e.clientX, e.clientY);
        if (!contained || inside) {
          wake();
          triggerClickSplash(x, y, getPaletteColor(colorPhase));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (p) p.down = false;
      if (e.pointerType !== "mouse") {
        pointers.delete(e.pointerId);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        updatePointer(t.identifier + 1000, t.clientX, t.clientY, true);
        if (clickSplash) {
          const { x, y, inside } = getNormalizedCoords(t.clientX, t.clientY);
          if (!contained || inside) {
            wake();
            triggerClickSplash(x, y, getPaletteColor(colorPhase));
          }
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        updatePointer(t.identifier + 1000, t.clientX, t.clientY, true);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        pointers.delete(e.changedTouches[i].identifier + 1000);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onContextRestored = () => {
      isContextLost = false;
      if (initWebGL()) {
        wake();
        if (!isSleeping && rafId === null) {
          lastFrameTime = performance.now();
          rafId = requestAnimationFrame(loop);
        }
      }
    };

    if (!initWebGL()) return;

    // Optional intro sweep (disabled if prefers-reduced-motion is enabled)
    if (intro && !prefersReducedMotion && !introPlayed) {
      introPlayed = true;
      const c = getPaletteColor(0.35);
      splat(0.35, 0.52, 600 * force, 180 * force, c);
      triggerClickSplash(0.55, 0.5, getPaletteColor(1.1));
    }

    const targetEl: Window | HTMLElement = contained ? container : window;
    targetEl.addEventListener("pointermove", onPointerMove as EventListener, { passive: true });
    targetEl.addEventListener("pointerdown", onPointerDown as EventListener, { passive: true });
    targetEl.addEventListener("pointerup", onPointerUp as EventListener, { passive: true });
    targetEl.addEventListener("touchstart", onTouchStart as EventListener, { passive: true });
    targetEl.addEventListener("touchmove", onTouchMove as EventListener, { passive: true });
    targetEl.addEventListener("touchend", onTouchEnd as EventListener, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    lastFrameTime = performance.now();
    lastActivityTime = performance.now();
    rafId = requestAnimationFrame(loop);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      targetEl.removeEventListener("pointermove", onPointerMove as EventListener);
      targetEl.removeEventListener("pointerdown", onPointerDown as EventListener);
      targetEl.removeEventListener("pointerup", onPointerUp as EventListener);
      targetEl.removeEventListener("touchstart", onTouchStart as EventListener);
      targetEl.removeEventListener("touchmove", onTouchMove as EventListener);
      targetEl.removeEventListener("touchend", onTouchEnd as EventListener);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
    };
  }, [
    clickSplash,
    colorSpeed,
    colors,
    contained,
    force,
    glow,
    intensity,
    intro,
    momentum,
    quality,
    rainbow,
    shading,
    size,
    swirl,
    theme,
    trail,
  ]);

  return (
    <div
      ref={containerRef}
      className="splash-cursor"
      data-contained={contained ? "true" : "false"}
      style={{ zIndex }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="splash-cursor-canvas" />
    </div>
  );
}
