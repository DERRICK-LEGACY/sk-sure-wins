"use client";

import { motion } from "framer-motion";

interface BaubleProps {
  color: "red" | "gold" | "green";
  size: number;
  stringHeight: number;
  className?: string;
  swayClass?: string;
}

const PALETTES = {
  red: {
    highlight: "#ff8a8a",
    mid: "#c92a2a",
    deep: "#6b1010",
    band: "rgba(255, 225, 225, 0.35)",
  },
  gold: {
    highlight: "#fff3b0",
    mid: "#d4af37",
    deep: "#7a5b0c",
    band: "rgba(255, 248, 214, 0.4)",
  },
  green: {
    highlight: "#5ec48e",
    mid: "#1b6b43",
    deep: "#082919",
    band: "rgba(200, 245, 220, 0.32)",
  },
};

function Bauble({ color, size, stringHeight, className = "", swayClass = "xmas-sway-a" }: BaubleProps) {
  const palette = PALETTES[color];
  const id = `xmas-grad-${color}-${size}-${stringHeight}`;
  const totalHeight = stringHeight + size + 16;
  const cx = size / 2 + 4;
  const cy = stringHeight + 10 + size / 2;
  const r = size / 2;

  return (
    <div
      className={`origin-top ${swayClass} ${className}`}
      style={{ width: size + 8, height: totalHeight }}
      aria-hidden="true"
    >
      <svg
        width={size + 8}
        height={totalHeight}
        viewBox={`0 0 ${size + 8} ${totalHeight}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <radialGradient id={id} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="42%" stopColor={palette.mid} />
            <stop offset="100%" stopColor={palette.deep} />
          </radialGradient>
          <linearGradient id={`${id}-cap`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9e7b18" />
            <stop offset="50%" stopColor="#f5de8a" />
            <stop offset="100%" stopColor="#8a6810" />
          </linearGradient>
        </defs>

        {/* Hanging golden string */}
        <line
          x1={cx}
          y1={0}
          x2={cx}
          y2={stringHeight + 4}
          stroke="#d4af37"
          strokeWidth="1.4"
          strokeOpacity="0.85"
        />

        {/* Top ring */}
        <circle
          cx={cx}
          cy={stringHeight + 5}
          r={3.2}
          stroke="#e6c453"
          strokeWidth="1.4"
          fill="none"
        />

        {/* Fluted cap */}
        <rect
          x={cx - size * 0.14}
          y={stringHeight + 6.5}
          width={size * 0.28}
          height={size * 0.12}
          rx={2}
          fill={`url(#${id}-cap)`}
        />

        {/* Glossy sphere */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />

        {/* Subtle curved ribbon bands */}
        <path
          d={`M ${cx - r * 0.94} ${cy - r * 0.08} Q ${cx} ${cy + r * 0.22} ${cx + r * 0.94} ${cy - r * 0.08}`}
          stroke={palette.band}
          strokeWidth={Math.max(1.2, size * 0.032)}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${cx - r * 0.97} ${cy + r * 0.14} Q ${cx} ${cy + r * 0.42} ${cx + r * 0.97} ${cy + r * 0.14}`}
          stroke={palette.band}
          strokeWidth={Math.max(1, size * 0.02)}
          strokeLinecap="round"
          fill="none"
        />

        {/* Soft specular highlight */}
        <ellipse
          cx={cx - r * 0.34}
          cy={cy - r * 0.32}
          rx={r * 0.18}
          ry={r * 0.11}
          transform={`rotate(-32 ${cx - r * 0.34} ${cy - r * 0.32})`}
          fill="rgba(255,255,255,0.42)"
        />
      </svg>
    </div>
  );
}

function SnowflakeMark({
  className = "",
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
    </svg>
  );
}

export function ChristmasOrnaments() {
  return (
    <div
      className="absolute inset-0 pointer-events-none select-none overflow-hidden z-[5]"
      aria-hidden="true"
    >
      {/* Left hanging ornament cluster (red, gold, green) */}
      <div className="hidden sm:flex items-start absolute top-0 left-3 md:left-6 lg:left-10 gap-3 md:gap-5 lg:gap-7">
        <Bauble color="red" size={46} stringHeight={135} swayClass="xmas-sway-a" className="hidden sm:block" />
        <Bauble color="gold" size={44} stringHeight={185} swayClass="xmas-sway-b" className="hidden md:block" />
        <Bauble color="green" size={32} stringHeight={112} swayClass="xmas-sway-c" className="hidden lg:block" />
      </div>

      {/* Compact mobile left cluster */}
      <div className="flex sm:hidden items-start absolute top-0 left-2 gap-1.5 opacity-90">
        <Bauble color="red" size={30} stringHeight={88} swayClass="xmas-sway-a" />
        <Bauble color="gold" size={24} stringHeight={118} swayClass="xmas-sway-b" />
      </div>

      {/* Right hanging ornament cluster (green, red, gold) */}
      <div className="hidden sm:flex items-start absolute top-0 right-3 md:right-6 lg:right-10 gap-3 md:gap-5 lg:gap-7">
        <Bauble color="green" size={34} stringHeight={215} swayClass="xmas-sway-c" className="hidden lg:block" />
        <Bauble color="red" size={38} stringHeight={122} swayClass="xmas-sway-b" className="hidden md:block" />
        <Bauble color="gold" size={56} stringHeight={170} swayClass="xmas-sway-a" className="hidden sm:block" />
      </div>

      {/* Compact mobile right cluster */}
      <div className="flex sm:hidden items-start absolute top-0 right-2 gap-1.5 opacity-90">
        <Bauble color="green" size={22} stringHeight={112} swayClass="xmas-sway-c" />
        <Bauble color="gold" size={32} stringHeight={86} swayClass="xmas-sway-a" />
      </div>

      {/* Subtle floating snowflakes & festive sparkle dots */}
      <SnowflakeMark size={18} className="xmas-float-a absolute top-[34%] left-[12%] text-white/30" />
      <SnowflakeMark size={13} className="xmas-float-b absolute top-[58%] left-[7%] text-sky-200/35" />
      <SnowflakeMark size={16} className="xmas-float-b absolute top-[72%] left-[18%] text-white/25 hidden sm:block" />
      <SnowflakeMark size={15} className="xmas-float-a absolute top-[44%] right-[14%] text-white/30" />
      <SnowflakeMark size={12} className="xmas-float-b absolute top-[66%] right-[9%] text-sky-200/30" />
      <SnowflakeMark size={14} className="xmas-float-a absolute top-[24%] right-[24%] text-white/20 hidden md:block" />

      <span className="xmas-twinkle absolute top-[48%] left-[21%] w-1.5 h-1.5 rounded-full bg-[#d4af37]/50 hidden md:block" />
      <span className="xmas-twinkle-delay absolute top-[32%] right-[21%] w-2 h-2 rounded-full bg-emerald-400/35 hidden md:block" />
      <span className="xmas-twinkle absolute top-[62%] left-[26%] w-1.5 h-1.5 rounded-full bg-red-400/40 hidden sm:block" />
      <span className="xmas-twinkle-delay absolute top-[55%] right-[24%] w-1.5 h-1.5 rounded-full bg-[#d4af37]/45 hidden sm:block" />
    </div>
  );
}

export function ChristmasBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-gradient-to-b from-[#134e2e] to-[#0b331d] border border-[#2d7a4f]/70 shadow-[0_6px_24px_rgba(11,51,29,0.55),0_0_0_1px_rgba(255,255,255,0.08)_inset] mb-3 sm:mb-4 select-none"
    >
      {/* Holly leaves & berries icon */}
      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-black/25 border border-white/10 shrink-0">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M12 13C9 10 5 10 3 13C5 15 8 16 12 13Z"
            fill="#22c55e"
            stroke="#14532d"
            strokeWidth="1"
          />
          <path
            d="M12 13C15 10 19 10 21 13C19 15 16 16 12 13Z"
            fill="#16a34a"
            stroke="#14532d"
            strokeWidth="1"
          />
          <circle cx="10.2" cy="11.2" r="2.2" fill="#ef4444" />
          <circle cx="13.8" cy="11.2" r="2.2" fill="#dc2626" />
          <circle cx="12" cy="14" r="2.1" fill="#b91c1c" />
          <circle cx="9.6" cy="10.5" r="0.6" fill="#fecaca" />
        </svg>
      </span>
      <span className="text-[11px] sm:text-xs font-bold tracking-wide text-white whitespace-nowrap">
        Merry Christmas from SK Sure Wins
      </span>
    </motion.div>
  );
}
