"use client";

import { useEffect, useRef, useState } from "react";

const CIRCUMFERENCE = 2 * Math.PI * 58; // r = 58
const DURATION_MS = 1250; // Snappy, silky initial reveal
const EXIT_MS = 720; // Smooth split-curtain departure

export function Preloader() {
  const [phase, setPhase] = useState<"loading" | "splitting" | "done">("loading");
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const arcRef = useRef<SVGCircleElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const quickTimer = window.setTimeout(() => setPhase("done"), 180);
      return () => window.clearTimeout(quickTimer);
    }

    let rafId = 0;
    let exitTimer = 0;
    let startTime = 0;

    // Ease-out cubic for a confident, luxury deceleration near 100%
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / DURATION_MS, 1);
      const progress = easeOutCubic(raw);
      const pct = Math.round(progress * 100);

      // Direct DOM updates = zero React re-renders per frame (butter-smooth 60fps+)
      if (percentRef.current) {
        percentRef.current.textContent = pct < 10 ? `0${pct}` : `${pct}`;
      }
      if (arcRef.current) {
        arcRef.current.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - progress)}`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setPhase("splitting");
        exitTimer = window.setTimeout(() => setPhase("done"), EXIT_MS);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
    };
  }, []);

  if (phase === "done") return null;

  const isSplitting = phase === "splitting";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading SK Sure Wins"
      className={`fixed inset-0 z-[9999] overflow-hidden ${
        isSplitting ? "pointer-events-none" : ""
      }`}
    >
      {/* Top Curtain Shutter (GPU translate3d only) */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-[#050508] will-change-transform"
        style={{
          transform: isSplitting ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 680ms cubic-bezier(0.76, 0, 0.24, 1)",
          backgroundImage:
            "radial-gradient(circle at 50% 100%, rgba(212, 175, 55, 0.14) 0%, rgba(5, 5, 8, 0) 58%)",
        }}
      />

      {/* Bottom Curtain Shutter (GPU translate3d only) */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#050508] will-change-transform"
        style={{
          transform: isSplitting ? "translate3d(0, 100%, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 680ms cubic-bezier(0.76, 0, 0.24, 1)",
          backgroundImage:
            "radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.1) 0%, rgba(5, 5, 8, 0) 58%)",
        }}
      />

      {/* Minimal Editorial Corner Brackets */}
      <div
        aria-hidden="true"
        className="absolute inset-5 sm:inset-8 pointer-events-none transition-opacity duration-300"
        style={{ opacity: isSplitting ? 0 : 0.45 }}
      >
        <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-[#D4AF37]/60" />
        <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-[#D4AF37]/60" />
        <span className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-[#D4AF37]/60" />
        <span className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-[#D4AF37]/60" />
      </div>

      {/* Horizontal Gold Split Seam */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-[#F4E3A6] to-transparent origin-center will-change-transform pointer-events-none"
        style={{
          opacity: isSplitting ? 0.95 : 0,
          transform: isSplitting ? "scaleX(1)" : "scaleX(0.08)",
          transition:
            "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease",
        }}
      />

      {/* Center Monogram & Progress Composition */}
      <div
        className="relative z-10 h-full w-full flex flex-col items-center justify-center px-6 will-change-transform"
        style={{
          opacity: isSplitting ? 0 : 1,
          transform: isSplitting ? "scale(0.94)" : "scale(1)",
          transition:
            "opacity 280ms ease, transform 420ms cubic-bezier(0.76, 0, 0.24, 1)",
        }}
      >
        {/* Precision Chronograph Emblem */}
        <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 pl-fade-in">
          {/* Outer slow-rotating segmented dial */}
          <svg
            viewBox="0 0 140 140"
            className="absolute inset-0 w-full h-full pl-ring-spin-rev will-change-transform"
            aria-hidden="true"
          >
            <circle
              cx="70"
              cy="70"
              r="66"
              fill="none"
              stroke="rgba(212, 175, 55, 0.22)"
              strokeWidth="1"
              strokeDasharray="2 7.5"
            />
          </svg>

          {/* Main Gold Progress Ring */}
          <svg
            viewBox="0 0 140 140"
            className="absolute inset-0 w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pl-gold-arc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF7D6" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9A7218" />
              </linearGradient>
            </defs>
            <circle
              cx="70"
              cy="70"
              r="58"
              fill="none"
              stroke="rgba(255, 255, 255, 0.06)"
              strokeWidth="1.5"
            />
            <circle
              ref={arcRef}
              cx="70"
              cy="70"
              r="58"
              fill="none"
              stroke="url(#pl-gold-arc)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE}
            />
          </svg>

          {/* Inner rotating glint arc */}
          <div
            aria-hidden="true"
            className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full border-t border-[#F4E3A6]/45 border-r border-transparent border-b border-transparent border-l border-transparent pl-ring-spin will-change-transform"
          />

          {/* Sculpted SK Monogram */}
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-full w-24 h-24 sm:w-28 sm:h-28 bg-[#09090d] border border-[#D4AF37]/20">
            <span
              aria-hidden="true"
              className="pl-sheen absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFF7D6]/18 to-transparent pointer-events-none"
            />
            <span className="font-heading text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FFF8DC] via-[#D4AF37] to-[#9E7516] leading-none">
              SK
            </span>
          </div>
        </div>

        {/* Wordmark */}
        <div className="mt-7 flex flex-col items-center gap-2 pl-fade-in-delay">
          <h2 className="font-heading text-lg sm:text-xl font-black tracking-[0.34em] text-white pl-[0.34em]">
            SK SURE <span className="text-[#D4AF37]">WINS</span>
          </h2>
          <p className="text-[10px] font-medium tracking-[0.38em] text-white/45 uppercase pl-[0.38em]">
            Munakapapula &bull; VIP Predictions
          </p>
        </div>

        {/* Razor-Thin Gold Progress Hairline + Tabular Counter */}
        <div className="mt-8 w-52 sm:w-64 flex flex-col items-center gap-2.5 pl-fade-in-delay">
          <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div
              ref={barRef}
              className="h-full w-full bg-gradient-to-r from-[#8A6414] via-[#D4AF37] to-[#FFF7D6] origin-left will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="w-full flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em]">
            <span className="text-white/40">Entering VIP Arena</span>
            <span className="text-[#F4E3A6] font-semibold tabular-nums">
              <span ref={percentRef}>00</span>%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
