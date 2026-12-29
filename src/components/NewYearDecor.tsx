"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Target: Midnight New Year 2027 in Uganda / East Africa Time (UTC+3).
 */
const NEW_YEAR_2027_MS = Date.parse("2027-01-01T00:00:00+03:00");

type ColorKey = "gold" | "red" | "blue" | "emerald" | "violet" | "platinum";

interface PaletteDef {
  hue: number;
  sat: number;
  inner: string;
  mid: string;
  outer: string;
}

const PALETTES: Record<ColorKey, PaletteDef> = {
  gold: {
    hue: 43,
    sat: 96,
    inner: "rgba(255, 252, 224, 0.98)",
    mid: "rgba(244, 198, 72, 0.48)",
    outer: "rgba(212, 175, 55, 0)",
  },
  red: {
    hue: 355,
    sat: 96,
    inner: "rgba(255, 232, 235, 0.98)",
    mid: "rgba(255, 62, 86, 0.50)",
    outer: "rgba(220, 20, 60, 0)",
  },
  blue: {
    hue: 212,
    sat: 96,
    inner: "rgba(232, 247, 255, 0.98)",
    mid: "rgba(56, 172, 255, 0.52)",
    outer: "rgba(30, 110, 255, 0)",
  },
  emerald: {
    hue: 150,
    sat: 90,
    inner: "rgba(232, 255, 244, 0.98)",
    mid: "rgba(42, 230, 140, 0.48)",
    outer: "rgba(16, 185, 129, 0)",
  },
  violet: {
    hue: 292,
    sat: 94,
    inner: "rgba(252, 235, 255, 0.98)",
    mid: "rgba(220, 92, 255, 0.50)",
    outer: "rgba(168, 85, 247, 0)",
  },
  platinum: {
    hue: 45,
    sat: 18,
    inner: "rgba(255, 255, 255, 0.98)",
    mid: "rgba(226, 236, 255, 0.42)",
    outer: "rgba(255, 255, 255, 0)",
  },
};

const COLOR_KEYS: ColorKey[] = ["red", "blue", "gold", "emerald", "violet", "platinum"];
const PRIMARY_BURST_COLORS: ColorKey[] = ["red", "blue", "gold", "emerald", "violet"];

interface Vec2 {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  style: "willow" | "ring" | "peony" | "dual";
  color: ColorKey;
  secondaryColor: ColorKey;
  scale: number;
  trail: Vec2[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  drag: number;
  gravity: number;
  color: ColorKey;
  hue: number;
  sat: number;
  size: number;
  twinkleOffset: number;
  trail: Vec2[];
}

interface TextSpark {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: ColorKey;
  hue: number;
  sat: number;
  size: number;
  phase: number;
  delay: number;
  isHeadline: boolean;
}

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  baseAlpha: number;
  phase: number;
  phaseSpeed: number;
  color: ColorKey;
}

function createGlowSprite(inner: string, mid: string, outer: string, size = 64) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  if (!gctx) return c;
  const half = size / 2;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.32, mid);
  grad.addColorStop(1, outer);
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Sample crisp pixel coordinates for the firework word finale:
 * Line 1: "2027"
 * Line 2: "FROM SK SURE WINS"
 */
function sampleTextFormation(width: number, height: number, isMobile: boolean) {
  const boxW = Math.floor(Math.min(Math.max(width * (isMobile ? 0.9 : 0.72), 290), 820));
  const boxH = Math.floor(Math.min(Math.max(boxW * 0.34, 120), 255));

  const off = document.createElement("canvas");
  off.width = boxW;
  off.height = boxH;
  const octx = off.getContext("2d");
  if (!octx) return null;

  octx.clearRect(0, 0, boxW, boxH);
  octx.fillStyle = "#ffffff";
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  // Line 1: Bold monumental "2027"
  const yearSize = Math.floor(boxH * 0.54);
  octx.font = `900 ${yearSize}px Outfit, Inter, Arial, sans-serif`;
  octx.fillText("2027", boxW / 2, boxH * 0.37);

  // Line 2: Crisp "FROM SK SURE WINS"
  const subSize = Math.floor(Math.min(boxH * 0.165, boxW * 0.064));
  octx.font = `800 ${subSize}px Outfit, Inter, Arial, sans-serif`;
  octx.fillText("FROM SK SURE WINS", boxW / 2, boxH * 0.78);

  const img = octx.getImageData(0, 0, boxW, boxH).data;
  const originX = (width - boxW) / 2;
  const originY = Math.max(height * (isMobile ? 0.14 : 0.15), 88);
  const centerX = width / 2;
  const centerY = originY + boxH * 0.45;

  // Separate sampling densities so "2027" glows ultra-thick and "FROM SK SURE WINS" stays super legible
  const yearStep = isMobile ? 5 : 6;
  const subStep = isMobile ? 3.5 : 4.2;

  const points: TextSpark[] = [];
  const subStartRow = Math.floor(boxH * 0.63);
  const yearAccentColors: ColorKey[] = ["gold", "red", "blue", "gold", "emerald", "violet"];

  // Sample "2027"
  for (let y = 0; y < subStartRow; y += yearStep) {
    for (let x = 0; x < boxW; x += yearStep) {
      const idx = (Math.floor(y) * boxW + Math.floor(x)) * 4 + 3;
      if (img[idx] > 140) {
        // Assign vibrant per-digit color blend (2 = red/gold, 0 = gold, 2 = blue, 7 = emerald/gold)
        const rel = x / boxW;
        let color: ColorKey = "gold";
        if (rel < 0.36) color = Math.random() < 0.35 ? "red" : "gold";
        else if (rel < 0.5) color = Math.random() < 0.25 ? "platinum" : "gold";
        else if (rel < 0.64) color = Math.random() < 0.4 ? "blue" : "gold";
        else color = Math.random() < 0.3 ? pickRandom(yearAccentColors) : "gold";

        const pal = PALETTES[color];
        points.push({
          sx: centerX + (Math.random() - 0.5) * 18,
          sy: centerY + (Math.random() - 0.5) * 18,
          tx: originX + x,
          ty: originY + y,
          x: centerX,
          y: centerY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.0 - 0.25,
          color,
          hue: pal.hue + (Math.random() - 0.5) * 10,
          sat: pal.sat,
          size: isMobile ? 1.9 : 2.3,
          phase: Math.random() * Math.PI * 2,
          delay: Math.random() * 0.14,
          isHeadline: true,
        });
      }
    }
  }

  // Sample "FROM SK SURE WINS"
  for (let y = subStartRow; y < boxH; y += subStep) {
    for (let x = 0; x < boxW; x += subStep) {
      const idx = (Math.floor(y) * boxW + Math.floor(x)) * 4 + 3;
      if (img[idx] > 115) {
        const roll = Math.random();
        const color: ColorKey =
          roll < 0.52 ? "platinum" : roll < 0.78 ? "gold" : roll < 0.9 ? "blue" : "red";
        const pal = PALETTES[color];
        points.push({
          sx: centerX + (Math.random() - 0.5) * 24,
          sy: originY + boxH * 0.78 + (Math.random() - 0.5) * 12,
          tx: originX + x,
          ty: originY + y,
          x: centerX,
          y: originY + boxH * 0.78,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 0.9 - 0.2,
          color,
          hue: pal.hue + (Math.random() - 0.5) * 8,
          sat: pal.sat,
          size: isMobile ? 1.35 : 1.65,
          phase: Math.random() * Math.PI * 2,
          delay: 0.08 + Math.random() * 0.16,
          isHeadline: false,
        });
      }
    }
  }

  // Keep particle budget smooth on all devices
  const maxPoints = isMobile ? 420 : 620;
  if (points.length > maxPoints) {
    const keepRatio = maxPoints / points.length;
    return {
      points: points.filter(() => Math.random() <= keepRatio),
      centerX,
      centerY,
      boxW,
      boxH,
    };
  }

  return { points, centerX, centerY, boxW, boxH };
}

/**
 * Rapid Multi-Color New Year 2027 Firework Engine + Sky-Written "2027 FROM SK SURE WINS"
 * - Big vibrant shells: Red, Blue, Gold, Emerald, Violet, Platinum (plus dual-color bursts!)
 * - Rapid continuous salvos filling the sky while keeping frame pacing buttery-smooth
 * - Periodic choreographed firework word formation: "2027" / "FROM SK SURE WINS"
 * - Pre-baked glow sprites per color (zero per-frame shadowBlur)
 * - Auto-pauses off-screen / hidden tab & respects prefers-reduced-motion
 * - Interactive: tap/click empty hero sky to launch extra giant multi-color burst
 */
export function NewYearDecor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    // Pre-bake color-matched spark flares & bokeh orbs once (huge GPU win)
    const flareSprites: Record<ColorKey, HTMLCanvasElement> = {
      gold: createGlowSprite(PALETTES.gold.inner, PALETTES.gold.mid, PALETTES.gold.outer, 40),
      red: createGlowSprite(PALETTES.red.inner, PALETTES.red.mid, PALETTES.red.outer, 40),
      blue: createGlowSprite(PALETTES.blue.inner, PALETTES.blue.mid, PALETTES.blue.outer, 40),
      emerald: createGlowSprite(
        PALETTES.emerald.inner,
        PALETTES.emerald.mid,
        PALETTES.emerald.outer,
        40
      ),
      violet: createGlowSprite(
        PALETTES.violet.inner,
        PALETTES.violet.mid,
        PALETTES.violet.outer,
        40
      ),
      platinum: createGlowSprite(
        PALETTES.platinum.inner,
        PALETTES.platinum.mid,
        PALETTES.platinum.outer,
        40
      ),
    };

    const bokehSprites: Record<ColorKey, HTMLCanvasElement> = {
      gold: createGlowSprite(
        "rgba(255, 240, 185, 0.50)",
        "rgba(212, 175, 55, 0.16)",
        "rgba(212, 175, 55, 0)",
        92
      ),
      red: createGlowSprite(
        "rgba(255, 165, 175, 0.42)",
        "rgba(235, 45, 75, 0.12)",
        "rgba(235, 45, 75, 0)",
        92
      ),
      blue: createGlowSprite(
        "rgba(165, 222, 255, 0.42)",
        "rgba(56, 152, 255, 0.12)",
        "rgba(56, 152, 255, 0)",
        92
      ),
      emerald: createGlowSprite(
        "rgba(170, 255, 215, 0.36)",
        "rgba(42, 210, 130, 0.11)",
        "rgba(42, 210, 130, 0)",
        92
      ),
      violet: createGlowSprite(
        "rgba(240, 185, 255, 0.36)",
        "rgba(195, 85, 255, 0.11)",
        "rgba(195, 85, 255, 0)",
        92
      ),
      platinum: createGlowSprite(
        "rgba(255, 255, 255, 0.40)",
        "rgba(220, 232, 255, 0.12)",
        "rgba(220, 232, 255, 0)",
        92
      ),
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;

    const bokeh: BokehOrb[] = [];
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    let textShow: {
      points: TextSpark[];
      elapsed: number; // seconds
      centerX: number;
      centerY: number;
      boxW: number;
      boxH: number;
    } | null = null;

    const seedBokeh = () => {
      bokeh.length = 0;
      const count = isMobile ? 12 : 20;
      for (let i = 0; i < count; i++) {
        bokeh.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isMobile ? 14 + Math.random() * 26 : 22 + Math.random() * 44,
          vy: -(0.14 + Math.random() * 0.28),
          vx: (Math.random() - 0.5) * 0.16,
          baseAlpha: 0.15 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.009 + Math.random() * 0.015,
          color: pickRandom(COLOR_KEYS),
        });
      }
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      isMobile = width < 640;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (bokeh.length === 0) seedBokeh();
    };

    const spawnBurst = (
      x: number,
      y: number,
      style: "willow" | "ring" | "peony" | "dual",
      colorOverride?: ColorKey,
      secondaryOverride?: ColorKey,
      scale = 1
    ) => {
      const maxSparks = isMobile ? 540 : 1050;
      if (sparks.length > maxSparks) return;

      const primary = colorOverride ?? pickRandom(PRIMARY_BURST_COLORS);
      const secondary =
        secondaryOverride ??
        pickRandom(COLOR_KEYS.filter((c) => c !== primary));

      const baseCount =
        style === "willow"
          ? isMobile
            ? 56
            : 96
          : style === "dual"
          ? isMobile
            ? 64
            : 108
          : style === "peony"
          ? isMobile
            ? 52
            : 88
          : isMobile
          ? 48
          : 78;

      const baseSpeed = (isMobile ? 3.5 : 5.2) * scale;

      for (let i = 0; i < baseCount; i++) {
        const isOuterRing =
          (style === "ring" || style === "dual") && i < Math.floor(baseCount * 0.62);

        const angle = isOuterRing
          ? (i / Math.floor(baseCount * 0.62)) * Math.PI * 2 + (Math.random() - 0.5) * 0.08
          : Math.random() * Math.PI * 2;

        const speed =
          style === "willow"
            ? baseSpeed * (0.26 + Math.pow(Math.random(), 0.68) * 0.96)
            : style === "peony"
            ? baseSpeed * (0.42 + Math.pow(Math.random(), 0.55) * 0.78)
            : isOuterRing
            ? baseSpeed * (0.9 + Math.random() * 0.18)
            : baseSpeed * (0.2 + Math.random() * 0.48);

        const useSecondary =
          style === "dual"
            ? !isOuterRing
            : style === "ring"
            ? !isOuterRing
            : Math.random() < 0.22;

        const chosenColor = useSecondary ? secondary : primary;
        const pal = PALETTES[chosenColor];
        const maxLife =
          style === "willow"
            ? 84 + Math.random() * 52
            : 58 + Math.random() * 34;

        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (style === "willow" ? 0.5 : 0.15),
          life: maxLife,
          maxLife,
          drag: style === "willow" ? 0.96 : 0.953,
          gravity: style === "willow" ? 0.056 : 0.044,
          color: chosenColor,
          hue: pal.hue + (Math.random() - 0.5) * 14,
          sat: pal.sat,
          size: (style === "willow" ? 1.8 : 1.55) * scale + Math.random() * 1.15,
          twinkleOffset: Math.random() * Math.PI * 2,
          trail: [{ x, y }],
        });
      }
    };

    const launchRocket = (opts?: {
      x?: number;
      y?: number;
      color?: ColorKey;
      scale?: number;
      style?: "willow" | "ring" | "peony" | "dual";
    }) => {
      // Spread across the entire sky (slight bias toward upper-outer framing)
      const zoneRoll = Math.random();
      const x =
        opts?.x ??
        (zoneRoll < 0.36
          ? width * (0.06 + Math.random() * 0.26)
          : zoneRoll < 0.72
          ? width * (0.68 + Math.random() * 0.26)
          : width * (0.28 + Math.random() * 0.44));

      const yDest =
        opts?.y ??
        height * (zoneRoll >= 0.72 ? 0.1 + Math.random() * 0.17 : 0.12 + Math.random() * 0.34);

      const startY = Math.min(height + 10, yDest + (isMobile ? 190 : 290) + Math.random() * 80);
      const travelY = Math.max(90, startY - yDest);
      const gravity = 0.105;
      const vy = -Math.sqrt(2 * gravity * travelY);
      const vx = (Math.random() - 0.5) * 0.9;
      const color = opts?.color ?? pickRandom(PRIMARY_BURST_COLORS);
      const secondaryColor = pickRandom(COLOR_KEYS.filter((c) => c !== color));
      const styles: Array<"willow" | "ring" | "peony" | "dual"> = [
        "dual",
        "peony",
        "willow",
        "ring",
      ];

      rockets.push({
        x,
        y: startY,
        vx,
        vy,
        targetY: yDest,
        style: opts?.style ?? pickRandom(styles),
        color,
        secondaryColor,
        scale: opts?.scale ?? 0.95 + Math.random() * 0.42,
        trail: [{ x, y: startY }],
      });
    };

    const triggerWordShow = () => {
      const sampled = sampleTextFormation(width, height, isMobile);
      if (!sampled || sampled.points.length === 0) return;
      textShow = { ...sampled, elapsed: 0 };
      // Accompany the word reveal with twin red & blue celebratory side bursts!
      spawnBurst(width * 0.12, height * 0.28, "dual", "red", "gold", 1.1);
      spawnBurst(width * 0.88, height * 0.28, "dual", "blue", "platinum", 1.1);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        ctx.globalAlpha = b.baseAlpha * 0.9;
        ctx.drawImage(bokehSprites[b.color], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    if (prefersReduced) {
      drawStaticFrame();
      return () => ro.disconnect();
    }

    let rafId = 0;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let startAt = performance.now();
    let lastTime = startAt;
    let nextLaunchAt = startAt + 1280; // Right as preloader curtain parts!
    let nextWordShowAt = startAt + 5600; // First "2027 FROM SK SURE WINS" reveal quickly
    let openingDone = false;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && tabVisible && !rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(frame);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(parent);

    const onVisibility = () => {
      tabVisible = document.visibilityState === "visible";
      if (inView && tabVisible && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Tap/click any empty spot in the hero sky for an instant giant multi-color burst!
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, select, textarea, [role='button']")) return;
      const rect = parent.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;
      spawnBurst(px, py, Math.random() < 0.5 ? "dual" : "willow", undefined, undefined, 1.3);
    };
    parent.addEventListener("pointerdown", onPointerDown);

    const frame = (now: number) => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }

      const rawDt = (now - lastTime) / 1000;
      const dtSec = Math.min(rawDt, 0.05);
      const dt = Math.min((now - lastTime) / 16.6667, 2.2);
      lastTime = now;

      // Grand opening multi-color salvo right as the split-curtain preloader finishes
      if (!openingDone && now >= nextLaunchAt) {
        openingDone = true;
        spawnBurst(width * 0.16, height * 0.24, "dual", "red", "gold", 1.25);
        spawnBurst(width * 0.84, height * 0.24, "dual", "blue", "platinum", 1.25);
        launchRocket({ x: width * 0.34, y: height * 0.16, color: "gold", scale: 1.15 });
        launchRocket({ x: width * 0.66, y: height * 0.18, color: "emerald", scale: 1.15 });
        launchRocket({ x: width * 0.5, y: height * 0.14, color: "violet", scale: 1.2 });
        nextLaunchAt = now + (isMobile ? 620 : 460);
      } else if (openingDone && now >= nextLaunchAt) {
        // Rapid continuous multi-color fireworks (frequent double salvos!)
        const salvoCount = Math.random() < (isMobile ? 0.32 : 0.48) ? 2 : 1;
        for (let k = 0; k < salvoCount; k++) {
          launchRocket();
        }
        nextLaunchAt =
          now + (isMobile ? 540 + Math.random() * 440 : 340 + Math.random() * 380);
      }

      // Choreographed Sky-Writing Finale: "2027" / "FROM SK SURE WINS"
      if (!textShow && now >= nextWordShowAt) {
        triggerWordShow();
        nextWordShowAt = now + 15500;
      }

      ctx.clearRect(0, 0, width, height);

      // Soft dark backdrop veil while the firework word holds so "2027 FROM SK SURE WINS" reads razor-crisp
      if (textShow) {
        const e = textShow.elapsed;
        let veilAlpha = 0;
        if (e < 0.5) veilAlpha = (e / 0.5) * 0.52;
        else if (e < 3.6) veilAlpha = 0.52;
        else if (e < 5.0) veilAlpha = (1 - (e - 3.6) / 1.4) * 0.52;
        if (veilAlpha > 0.01) {
          const vg = ctx.createRadialGradient(
            textShow.centerX,
            textShow.centerY,
            textShow.boxH * 0.15,
            textShow.centerX,
            textShow.centerY,
            textShow.boxW * 0.72
          );
          vg.addColorStop(0, `rgba(4, 4, 10, ${veilAlpha})`);
          vg.addColorStop(1, "rgba(4, 4, 10, 0)");
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, width, height);
        }
      }

      ctx.globalCompositeOperation = "lighter";

      // 1. Soft rising multi-color bokeh orbs
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        b.y += b.vy * dt;
        b.x += b.vx * dt;
        b.phase += b.phaseSpeed * dt;

        if (b.y < -b.r) {
          b.y = height + b.r;
          b.x = Math.random() * width;
          b.color = pickRandom(COLOR_KEYS);
        }

        const alpha = b.baseAlpha * (0.72 + Math.sin(b.phase) * 0.28);
        ctx.globalAlpha = alpha;
        ctx.drawImage(bokehSprites[b.color], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }

      // 2. Ascending firework rockets with bright glowing tails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.105 * dt;

        const prev = r.trail[0];
        const pal = PALETTES[r.color];
        const grad = ctx.createLinearGradient(prev.x, prev.y, r.x, r.y);
        grad.addColorStop(0, `hsla(${pal.hue}, ${pal.sat}%, 60%, 0)`);
        grad.addColorStop(1, `hsla(${pal.hue}, ${pal.sat}%, 85%, 0.92)`);
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.globalAlpha = 0.95;
        ctx.drawImage(flareSprites[r.color], r.x - 9, r.y - 9, 18, 18);

        if (r.vy >= -0.4 || r.y <= r.targetY) {
          spawnBurst(r.x, r.y, r.style, r.color, r.secondaryColor, r.scale);
          rockets.splice(i, 1);
        }
      }

      // 3. Large vibrant multi-color explosion sparks with silky glowing trails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 7) s.trail.shift();

        const dragFactor = Math.pow(s.drag, dt);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const t = s.life / s.maxLife;
        const flicker =
          t < 0.48 ? 0.6 + 0.4 * Math.sin(now * 0.03 + s.twinkleOffset) : 1;
        const alpha = Math.pow(t, 1.2) * flicker;
        const lightness = s.color === "platinum" ? 88 + t * 12 : 56 + t * 38;

        const tail = s.trail[0];
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = `hsl(${s.hue}, ${s.sat}%, ${lightness}%)`;
        ctx.lineWidth = s.size * (0.45 + t * 0.95);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        for (let k = 1; k < s.trail.length; k++) {
          ctx.lineTo(s.trail[k].x, s.trail[k].y);
        }
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Vivid color-matched ember flare head
        if (t > 0.2) {
          const flareR = s.size * (3.2 + t * 2.8);
          ctx.globalAlpha = alpha * 0.72;
          ctx.drawImage(
            flareSprites[s.color],
            s.x - flareR,
            s.y - flareR,
            flareR * 2,
            flareR * 2
          );
        }
      }

      // 4. Choreographed Firework Text Formation ("2027" / "FROM SK SURE WINS")
      if (textShow) {
        textShow.elapsed += dtSec;
        const e = textShow.elapsed;
        const holdEnd = 3.55;
        const endAt = 5.4;

        if (e >= endAt) {
          textShow = null;
        } else {
          const pts = textShow.points;
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            let alpha = 1;

            if (e < holdEnd) {
              // Phase 1: Explosive bloom into exact letterform (ease-out quart)
              const local = Math.max(0, Math.min((e - p.delay) / 0.68, 1));
              const eased = 1 - Math.pow(1 - local, 4);
              p.x = p.sx + (p.tx - p.sx) * eased;
              p.y = p.sy + (p.ty - p.sy) * eased;
              const twinkle = 0.72 + 0.28 * Math.sin(now * 0.014 + p.phase);
              alpha = Math.min(local * 1.4, 1) * twinkle;
            } else {
              // Phase 3: Dissolve gracefully into falling glowing firework embers
              const dtDiss = e - holdEnd;
              const norm = Math.min(dtDiss / (endAt - holdEnd), 1);
              p.vy += 0.065 * dt;
              p.vx *= Math.pow(0.985, dt);
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              const twinkle = 0.55 + 0.45 * Math.sin(now * 0.028 + p.phase);
              alpha = Math.pow(1 - norm, 1.3) * twinkle;
            }

            if (alpha <= 0.02) continue;

            const flareR = p.size * (p.isHeadline ? 3.9 : 3.2);
            ctx.globalAlpha = alpha * 0.92;
            ctx.drawImage(
              flareSprites[p.color],
              p.x - flareR,
              p.y - flareR,
              flareR * 2,
              flareR * 2
            );

            // Crisp pinpoint hot core so every letter stays super sharp
            ctx.globalAlpha = alpha;
            ctx.fillStyle = `hsl(${p.hue}, ${Math.max(25, p.sat - 35)}%, 94%)`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      parent.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
    />
  );
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getTimeLeft(): TimeLeft {
  const diff = NEW_YEAR_2027_MS - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    arrived: false,
  };
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

/**
 * Refined Luxury Horology Countdown to 2027 (Kampala / EAT UTC+3).
 * Automatically flips to "Happy New Year 2027" once midnight arrives.
 */
export function NewYearBadge() {
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTime(getTimeLeft());
    const id = window.setInterval(() => {
      setTime(getTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!time) {
    return (
      <div
        aria-hidden="true"
        className="h-[38px] w-[236px] rounded-full border border-[#D4AF37]/25 bg-black/35 mb-4 sm:mb-5"
      />
    );
  }

  if (time.arrived) {
    return (
      <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-black/55 backdrop-blur-md border border-[#D4AF37]/55 mb-4 sm:mb-5 select-none">
        <span className="w-1.5 h-1.5 rounded-full bg-[#F4E3A6] animate-pulse" aria-hidden="true" />
        <span className="font-heading text-xs sm:text-sm font-semibold tracking-[0.04em] text-[#FFF8DC]">
          Happy New Year 2027
        </span>
      </div>
    );
  }

  const units = [
    { value: pad2(time.days), label: "d" },
    { value: pad2(time.hours), label: "h" },
    { value: pad2(time.minutes), label: "m" },
    { value: pad2(time.seconds), label: "s" },
  ];

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={`Countdown to New Year 2027: ${time.days} days, ${time.hours} hours, ${time.minutes} minutes, ${time.seconds} seconds`}
      className="inline-flex items-center gap-3 px-4 sm:px-5 py-2 rounded-full bg-black/50 backdrop-blur-md border border-[#D4AF37]/40 mb-4 sm:mb-5 select-none max-w-full"
    >
      <span className="inline-flex items-center gap-2 shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse" aria-hidden="true" />
        <span className="font-heading text-[11px] sm:text-xs font-semibold tracking-[0.06em] text-[#F4E3A6]">
          2027
        </span>
      </span>

      <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />

      <div className="inline-flex items-baseline gap-2 sm:gap-2.5 font-heading tabular-nums">
        {units.map((u, idx) => (
          <span key={u.label} className="inline-flex items-baseline gap-0.5">
            <span className="text-xs sm:text-sm font-bold text-white tracking-tight">
              {u.value}
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium text-[#D4AF37]/85">
              {u.label}
            </span>
            {idx < units.length - 1 && (
              <span className="ml-1.5 sm:ml-2 text-white/20 text-[11px]" aria-hidden="true">
                :
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
