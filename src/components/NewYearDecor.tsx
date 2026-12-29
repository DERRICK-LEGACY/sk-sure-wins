"use client";

import { motion } from "framer-motion";

interface PendantProps {
  variant: "starburst" | "diamond" | "medallion";
  size: number;
  stringHeight: number;
  className?: string;
  swayClass?: string;
  uid: string;
}

function GalaPendant({
  variant,
  size,
  stringHeight,
  className = "",
  swayClass = "ny-sway-a",
  uid,
}: PendantProps) {
  const totalHeight = stringHeight + size + 18;
  const cx = size / 2 + 8;
  const cy = stringHeight + 10 + size / 2;
  const r = size / 2;

  return (
    <div
      className={`origin-top will-change-transform ${swayClass} ${className}`}
      style={{ width: size + 16, height: totalHeight }}
      aria-hidden="true"
    >
      <svg
        width={size + 16}
        height={totalHeight}
        viewBox={`0 0 ${size + 16} ${totalHeight}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={`ny-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="45%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8A6414" />
          </linearGradient>
          <linearGradient id={`ny-plat-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <radialGradient id={`ny-onyx-${uid}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#3B3522" />
            <stop offset="55%" stopColor="#14141C" />
            <stop offset="100%" stopColor="#07070A" />
          </radialGradient>
        </defs>

        {/* Fine gold drop string */}
        <line
          x1={cx}
          y1={0}
          x2={cx}
          y2={stringHeight + 4}
          stroke={`url(#ny-gold-${uid})`}
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />

        {/* Delicate clasp bead */}
        <circle cx={cx} cy={stringHeight + 4.5} r={2.4} fill="#F4E3A6" />

        {variant === "starburst" && (
          <g transform={`translate(${cx}, ${cy})`}>
            {/* 8-point sculpted champagne star */}
            <path
              d={`M 0 ${-r} L ${r * 0.22} ${-r * 0.22} L ${r} 0 L ${r * 0.22} ${r * 0.22} L 0 ${r} L ${-r * 0.22} ${r * 0.22} L ${-r} 0 L ${-r * 0.22} ${-r * 0.22} Z`}
              fill={`url(#ny-gold-${uid})`}
            />
            <path
              d={`M ${-r * 0.56} ${-r * 0.56} L ${r * 0.56} ${r * 0.56} M ${r * 0.56} ${-r * 0.56} L ${-r * 0.56} ${r * 0.56}`}
              stroke="#FFF7D6"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            <circle cx={0} cy={0} r={r * 0.16} fill="#FFFFFF" />
          </g>
        )}

        {variant === "diamond" && (
          <g transform={`translate(${cx}, ${cy})`}>
            {/* Faceted midnight-obsidian & gold diamond */}
            <polygon
              points={`0,${-r} ${r * 0.82},0 0,${r} ${-r * 0.82},0`}
              fill={`url(#ny-onyx-${uid})`}
              stroke={`url(#ny-gold-${uid})`}
              strokeWidth="1.6"
            />
            <polygon
              points={`0,${-r * 0.62} ${r * 0.5},0 0,${r * 0.62} ${-r * 0.5},0`}
              fill="none"
              stroke="#F4E3A6"
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
            <circle cx={0} cy={0} r={r * 0.12} fill="#F4E3A6" />
          </g>
        )}

        {variant === "medallion" && (
          <g transform={`translate(${cx}, ${cy})`}>
            {/* Double-ring art-deco medallion */}
            <circle
              cx={0}
              cy={0}
              r={r * 0.92}
              fill={`url(#ny-onyx-${uid})`}
              stroke={`url(#ny-plat-${uid})`}
              strokeWidth="1.4"
            />
            <circle
              cx={0}
              cy={0}
              r={r * 0.68}
              fill="none"
              stroke="#D4AF37"
              strokeWidth="0.9"
              strokeDasharray="2.5 3.5"
              strokeOpacity="0.85"
            />
            <path
              d={`M 0 ${-r * 0.45} L ${r * 0.12} ${-r * 0.12} L ${r * 0.45} 0 L ${r * 0.12} ${r * 0.12} L 0 ${r * 0.45} L ${-r * 0.12} ${r * 0.12} L ${-r * 0.45} 0 L ${-r * 0.12} ${-r * 0.12} Z`}
              fill="#FFF7D6"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

interface FireworkProps {
  size: number;
  color: "gold" | "champagne" | "ice";
  className?: string;
}

const BURST_COLORS = {
  gold: { ray: "#D4AF37", tip: "#FFF4C2" },
  champagne: { ray: "#F4E3A6", tip: "#FFFFFF" },
  ice: { ray: "#7DD3FC", tip: "#E0F2FE" },
};

function FireworkBurst({ size, color, className = "" }: FireworkProps) {
  const palette = BURST_COLORS[color];
  const rays = 12;
  const c = size / 2;
  const inner = size * 0.14;
  const outer = size * 0.42;
  const tip = size * 0.47;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`will-change-transform ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: rays }).map((_, i) => {
        const angle = (i * 360) / rays;
        const rad = (angle * Math.PI) / 180;
        const isLong = i % 2 === 0;
        const rEnd = isLong ? outer : outer * 0.72;
        const rTip = isLong ? tip : outer * 0.8;
        return (
          <g key={i}>
            <line
              x1={c + Math.cos(rad) * inner}
              y1={c + Math.sin(rad) * inner}
              x2={c + Math.cos(rad) * rEnd}
              y2={c + Math.sin(rad) * rEnd}
              stroke={palette.ray}
              strokeWidth={isLong ? 1.5 : 1}
              strokeLinecap="round"
              strokeOpacity={isLong ? 0.85 : 0.55}
            />
            <circle
              cx={c + Math.cos(rad) * rTip}
              cy={c + Math.sin(rad) * rTip}
              r={isLong ? 1.8 : 1.1}
              fill={palette.tip}
              fillOpacity={isLong ? 0.95 : 0.65}
            />
          </g>
        );
      })}
      <circle cx={c} cy={c} r={2.2} fill="#FFFFFF" fillOpacity="0.9" />
    </svg>
  );
}

function SparkleStar({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={`will-change-transform ${className}`}
      aria-hidden="true"
    >
      <path d="M12 2L14.1 9.9L22 12L14.1 14.1L12 22L9.9 14.1L2 12L9.9 9.9L12 2Z" />
    </svg>
  );
}

export function NewYearDecor() {
  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden z-[5] select-none"
      aria-hidden="true"
    >
      {/* Left Hanging Gala Pendants (Desktop & Tablet) */}
      <div className="flex items-start absolute top-0 left-3 sm:left-6 md:left-12 gap-3 sm:gap-5">
        <GalaPendant
          uid="l1"
          variant="starburst"
          size={44}
          stringHeight={116}
          swayClass="ny-sway-a"
          className="hidden sm:block"
        />
        <GalaPendant
          uid="l2"
          variant="diamond"
          size={42}
          stringHeight={168}
          swayClass="ny-sway-b"
          className="hidden md:block"
        />
        <GalaPendant
          uid="l3"
          variant="medallion"
          size={32}
          stringHeight={96}
          swayClass="ny-sway-c"
          className="hidden lg:block"
        />
      </div>

      {/* Compact Mobile Left Pendants */}
      <div className="flex sm:hidden items-start absolute top-0 left-2 gap-1.5 opacity-90">
        <GalaPendant uid="ml1" variant="starburst" size={28} stringHeight={78} swayClass="ny-sway-a" />
        <GalaPendant uid="ml2" variant="diamond" size={22} stringHeight={106} swayClass="ny-sway-b" />
      </div>

      {/* Right Hanging Gala Pendants (Desktop & Tablet) */}
      <div className="flex items-start absolute top-0 right-3 sm:right-6 md:right-12 gap-3 sm:gap-5">
        <GalaPendant
          uid="r1"
          variant="medallion"
          size={34}
          stringHeight={184}
          swayClass="ny-sway-c"
          className="hidden lg:block"
        />
        <GalaPendant
          uid="r2"
          variant="diamond"
          size={38}
          stringHeight={108}
          swayClass="ny-sway-b"
          className="hidden md:block"
        />
        <GalaPendant
          uid="r3"
          variant="starburst"
          size={50}
          stringHeight={148}
          swayClass="ny-sway-a"
          className="hidden sm:block"
        />
      </div>

      {/* Compact Mobile Right Pendants */}
      <div className="flex sm:hidden items-start absolute top-0 right-2 gap-1.5 opacity-90">
        <GalaPendant uid="mr1" variant="diamond" size={22} stringHeight={104} swayClass="ny-sway-c" />
        <GalaPendant uid="mr2" variant="starburst" size={30} stringHeight={76} swayClass="ny-sway-a" />
      </div>

      {/* Subtle Blooming Firework Bursts (GPU transform + opacity only) */}
      <FireworkBurst
        size={130}
        color="gold"
        className="ny-burst-a absolute top-[20%] left-[6%] sm:left-[12%] hidden sm:block"
      />
      <FireworkBurst
        size={96}
        color="champagne"
        className="ny-burst-b absolute top-[46%] left-[3%] hidden md:block"
      />
      <FireworkBurst
        size={140}
        color="champagne"
        className="ny-burst-b absolute top-[18%] right-[6%] sm:right-[11%] hidden sm:block"
      />
      <FireworkBurst
        size={88}
        color="ice"
        className="ny-burst-c absolute top-[52%] right-[5%] hidden md:block"
      />
      {/* Soft mobile firework accents */}
      <FireworkBurst
        size={78}
        color="gold"
        className="ny-burst-a absolute top-[24%] left-[4%] block sm:hidden"
      />
      <FireworkBurst
        size={74}
        color="champagne"
        className="ny-burst-b absolute top-[22%] right-[4%] block sm:hidden"
      />

      {/* Floating 4-Point Champagne Sparkles */}
      <SparkleStar size={16} className="ny-twinkle absolute top-[36%] left-[15%] text-[#F4E3A6]/70" />
      <SparkleStar size={11} className="ny-twinkle-delay absolute top-[62%] left-[9%] text-white/55" />
      <SparkleStar size={14} className="ny-twinkle absolute top-[72%] left-[20%] text-[#D4AF37]/65 hidden sm:block" />
      <SparkleStar size={15} className="ny-twinkle-delay absolute top-[40%] right-[15%] text-[#F4E3A6]/70" />
      <SparkleStar size={11} className="ny-twinkle absolute top-[65%] right-[10%] text-sky-200/55" />
      <SparkleStar size={13} className="ny-twinkle-delay absolute top-[26%] right-[24%] text-white/50 hidden md:block" />

      {/* Minimal Metallic Confetti Shards (outer edges only) */}
      <span className="ny-drift-a absolute top-[30%] left-[19%] w-1 h-3 rounded-full bg-[#F4E3A6]/55 rotate-45 hidden md:block" />
      <span className="ny-drift-b absolute top-[56%] left-[14%] w-1 h-2.5 rounded-full bg-[#D4AF37]/50 -rotate-12 hidden sm:block" />
      <span className="ny-drift-a absolute top-[68%] right-[18%] w-1 h-3 rounded-full bg-white/40 rotate-12 hidden md:block" />
      <span className="ny-drift-b absolute top-[34%] right-[20%] w-1 h-2.5 rounded-full bg-[#F4E3A6]/50 -rotate-45 hidden sm:block" />
    </div>
  );
}

export function NewYearBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-gradient-to-b from-[#1a160c] to-[#0c0b09] border border-[#D4AF37]/55 shadow-[0_6px_24px_rgba(0,0,0,0.5),0_0_0_1px_rgba(244,227,166,0.1)_inset] mb-3 sm:mb-4 select-none"
    >
      {/* Subtle GPU shimmer pass */}
      <span
        aria-hidden="true"
        className="ny-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F4E3A6]/20 to-transparent pointer-events-none"
      />

      {/* Champagne starburst emblem */}
      <span className="relative z-10 flex items-center justify-center w-6 h-6 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 shrink-0">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
            fill="#F4E3A6"
          />
          <circle cx="19" cy="5" r="1.4" fill="#D4AF37" />
          <circle cx="5.5" cy="18.5" r="1.1" fill="#FFFFFF" />
        </svg>
      </span>

      <span className="relative z-10 text-[11px] sm:text-xs font-bold tracking-wide text-white/95 whitespace-nowrap">
        Happy New Year{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF7D6] via-[#D4AF37] to-[#F4E3A6] font-black">
          2027
        </span>{" "}
        from SK Sure Wins
      </span>
    </motion.div>
  );
}
