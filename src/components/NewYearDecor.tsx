"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Target: Midnight New Year 2027 in Uganda / East Africa Time (UTC+3).
 */
const NEW_YEAR_2027_MS = Date.parse("2027-01-01T00:00:00+03:00");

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
  style: "willow" | "ring";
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
  hue: number;
  sat: number;
  size: number;
  twinkleOffset: number;
  isPlatinum: boolean;
  trail: Vec2[];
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
  sprite: "gold" | "ivory";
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
  grad.addColorStop(0.35, mid);
  grad.addColorStop(1, outer);
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

/**
 * Luxury New Year 2027 Ambient Canvas:
 * - Pre-baked glow sprites (zero per-frame shadowBlur = smooth 60/120 FPS)
 * - Clean transparent clearRect + velocity trails (zero Safari smudge artifact over <video>)
 * - Pauses automatically when scrolled out of view or tab is hidden
 * - Respects prefers-reduced-motion
 * - Interactive: tapping/clicking open hero sky launches an extra gold willow burst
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

    // Pre-bake soft radial sprites once (massive perf win over shadowBlur)
    const goldBokehSprite = createGlowSprite(
      "rgba(255, 240, 185, 0.55)",
      "rgba(212, 175, 55, 0.18)",
      "rgba(212, 175, 55, 0)",
      96
    );
    const ivoryBokehSprite = createGlowSprite(
      "rgba(255, 255, 255, 0.45)",
      "rgba(244, 227, 166, 0.12)",
      "rgba(244, 227, 166, 0)",
      96
    );
    const sparkFlareSprite = createGlowSprite(
      "rgba(255, 252, 232, 0.95)",
      "rgba(244, 204, 102, 0.35)",
      "rgba(212, 175, 55, 0)",
      36
    );

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;

    const bokeh: BokehOrb[] = [];
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const seedBokeh = () => {
      bokeh.length = 0;
      const count = isMobile ? 11 : 18;
      for (let i = 0; i < count; i++) {
        const isEdge = i % 3 !== 0;
        const leftSide = i % 2 === 0;
        const x = isEdge
          ? leftSide
            ? Math.random() * width * 0.34
            : width * (0.66 + Math.random() * 0.34)
          : Math.random() * width;

        bokeh.push({
          x,
          y: Math.random() * height,
          r: isMobile ? 12 + Math.random() * 24 : 18 + Math.random() * 44,
          vy: -(0.12 + Math.random() * 0.24),
          vx: (Math.random() - 0.5) * 0.12,
          baseAlpha: 0.18 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.008 + Math.random() * 0.014,
          sprite: Math.random() < 0.72 ? "gold" : "ivory",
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

    const spawnBurst = (x: number, y: number, style: "willow" | "ring") => {
      // Soft cap to keep frame pacing rock-solid even with rapid clicks
      if (sparks.length > (isMobile ? 220 : 420)) return;

      const count = style === "willow" ? (isMobile ? 42 : 70) : isMobile ? 34 : 54;
      const baseSpeed = isMobile ? 2.2 : 3.2;

      for (let i = 0; i < count; i++) {
        const isRingOuter = style === "ring" && i < Math.floor(count * 0.72);
        const angle = isRingOuter
          ? (i / Math.floor(count * 0.72)) * Math.PI * 2 + (Math.random() - 0.5) * 0.06
          : Math.random() * Math.PI * 2;

        const speed =
          style === "willow"
            ? baseSpeed * (0.28 + Math.pow(Math.random(), 0.7) * 0.92)
            : isRingOuter
            ? baseSpeed * (0.85 + Math.random() * 0.16)
            : baseSpeed * (0.18 + Math.random() * 0.42);

        const isPlatinum = Math.random() < 0.18;
        const maxLife =
          style === "willow" ? 78 + Math.random() * 44 : 54 + Math.random() * 28;

        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (style === "willow" ? 0.35 : 0.1),
          life: maxLife,
          maxLife,
          drag: style === "willow" ? 0.962 : 0.955,
          gravity: style === "willow" ? 0.052 : 0.038,
          hue: isPlatinum ? 44 : 38 + Math.random() * 14,
          sat: isPlatinum ? 30 : 88,
          size: style === "willow" ? 1.1 + Math.random() * 1.1 : 1.0 + Math.random() * 0.9,
          twinkleOffset: Math.random() * Math.PI * 2,
          isPlatinum,
          trail: [{ x, y }],
        });
      }
    };

    const launchRocket = (targetX?: number, targetY?: number, styleOverride?: "willow" | "ring") => {
      // Frame the left & right sky bands so the center headline remains ultra-readable
      const onLeft = Math.random() < 0.5;
      const x =
        targetX ??
        (onLeft
          ? width * (0.07 + Math.random() * 0.21)
          : width * (0.72 + Math.random() * 0.21));
      const yDest = targetY ?? height * (0.16 + Math.random() * 0.24);
      const startY = Math.min(height, yDest + (isMobile ? 160 : 250) + Math.random() * 60);
      const travelY = Math.max(80, startY - yDest);
      const gravity = 0.095;
      const vy = -Math.sqrt(2 * gravity * travelY);
      const vx = (Math.random() - 0.5) * 0.55;

      rockets.push({
        x,
        y: startY,
        vx,
        vy,
        targetY: yDest,
        style: styleOverride ?? (Math.random() < 0.68 ? "willow" : "ring"),
        trail: [{ x, y: startY }],
      });
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        const sprite = b.sprite === "gold" ? goldBokehSprite : ivoryBokehSprite;
        ctx.globalAlpha = b.baseAlpha * 0.85;
        ctx.drawImage(sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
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
    let nextLaunchAt = performance.now() + 1350;
    let lastTime = performance.now();
    let initialSalvoDone = false;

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

    // Subtle delight: click/tap anywhere on empty hero sky to fire a custom golden willow burst
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button, input, select, textarea, [role='button']")) return;
      const rect = parent.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;
      spawnBurst(px, py, "willow");
    };
    parent.addEventListener("pointerdown", onPointerDown);

    const frame = (now: number) => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }

      // Frame-rate independent step clamped so tab switches don't jump
      const dt = Math.min((now - lastTime) / 16.6667, 2.2);
      lastTime = now;

      // Clean opening double-burst framing left & right right as the preloader opens
      if (!initialSalvoDone && now >= nextLaunchAt) {
        initialSalvoDone = true;
        spawnBurst(width * (isMobile ? 0.16 : 0.17), height * 0.24, "willow");
        spawnBurst(width * (isMobile ? 0.84 : 0.83), height * 0.28, "ring");
        nextLaunchAt = now + (isMobile ? 2800 : 2100);
      } else if (initialSalvoDone && now >= nextLaunchAt) {
        launchRocket();
        nextLaunchAt = now + (isMobile ? 2600 + Math.random() * 1400 : 1850 + Math.random() * 1350);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      // 1. Soft rising champagne bokeh orbs
      for (let i = 0; i < bokeh.length; i++) {
        const b = bokeh[i];
        b.y += b.vy * dt;
        b.x += b.vx * dt;
        b.phase += b.phaseSpeed * dt;

        if (b.y < -b.r) {
          b.y = height + b.r;
          const leftSide = Math.random() < 0.5;
          b.x =
            Math.random() < 0.68
              ? leftSide
                ? Math.random() * width * 0.34
                : width * (0.66 + Math.random() * 0.34)
              : Math.random() * width;
        }

        const alpha = b.baseAlpha * (0.72 + Math.sin(b.phase) * 0.28);
        const sprite = b.sprite === "gold" ? goldBokehSprite : ivoryBokehSprite;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }

      // 2. Ascending firework rockets with delicate champagne slipstream
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.095 * dt;

        const prev = r.trail[0];
        const grad = ctx.createLinearGradient(prev.x, prev.y, r.x, r.y);
        grad.addColorStop(0, "rgba(212, 175, 55, 0)");
        grad.addColorStop(1, "rgba(255, 246, 210, 0.85)");
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.globalAlpha = 0.9;
        ctx.drawImage(sparkFlareSprite, r.x - 6, r.y - 6, 12, 12);

        if (r.vy >= -0.35 || r.y <= r.targetY) {
          spawnBurst(r.x, r.y, r.style);
          rockets.splice(i, 1);
        }
      }

      // 3. Weeping-willow gold & platinum sparks with real drag + gravity + shimmer
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 6) s.trail.shift();

        const dragFactor = Math.pow(s.drag, dt);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const t = s.life / s.maxLife; // 1 -> 0
        // Subtle ember twinkle near tail end
        const flicker = t < 0.42 ? 0.65 + 0.35 * Math.sin(now * 0.025 + s.twinkleOffset) : 1;
        const alpha = Math.pow(t, 1.35) * flicker;
        const lightness = s.isPlatinum ? 88 + t * 12 : 52 + t * 44;

        const tail = s.trail[0];
        ctx.globalAlpha = alpha * 0.82;
        ctx.strokeStyle = `hsl(${s.hue}, ${s.sat}%, ${lightness}%)`;
        ctx.lineWidth = s.size * (0.45 + t * 0.85);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        for (let k = 1; k < s.trail.length; k++) {
          ctx.lineTo(s.trail[k].x, s.trail[k].y);
        }
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp hot-white ember tip flare
        if (t > 0.25) {
          const flareR = s.size * (2.6 + t * 2.2);
          ctx.globalAlpha = alpha * 0.65;
          ctx.drawImage(sparkFlareSprite, s.x - flareR, s.y - flareR, flareR * 2, flareR * 2);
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
 * SSR-safe: avoids hydration mismatch by mounting ticking digits client-side.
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

  // Stable height placeholder before client mount to avoid layout shift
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
