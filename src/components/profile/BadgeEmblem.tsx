"use client";

import React from "react";
import {
  BadgeCheck,
  Boxes,
  Building2,
  Clock,
  Flag,
  Gift,
  HandHeart,
  Leaf,
  Lock,
  MessagesSquare,
  Mountain,
  Recycle,
  ShieldCheck,
  Sprout,
  Star,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Rarity } from "@/lib/badges";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  sprout: Sprout,
  tag: Tag,
  "badge-check": BadgeCheck,
  messages: MessagesSquare,
  "hand-heart": HandHeart,
  building: Building2,
  boxes: Boxes,
  wrench: Wrench,
  recycle: Recycle,
  clock: Clock,
  leaf: Leaf,
  star: Star,
  shield: ShieldCheck,
  gift: Gift,
  mountain: Mountain,
  flag: Flag,
};

// Cada raridade tem um material: papel kraft, verde da folha, verde-broto e o verde-noite com dourado.
const PALETTE: Record<Rarity, { rim: string; face: string; inner: string; icon: string; ribbon?: string }> = {
  comum: { rim: "#a97e52", face: "#d4b489", inner: "#e3cba9", icon: "#3d2c1c" },
  raro: { rim: "#104d29", face: "#2a8440", inner: "#3c903c", icon: "#ffffff" },
  epico: { rim: "#455a21", face: "#a8cc54", inner: "#c1dc7e", icon: "#1e290c", ribbon: "#577224" },
  lendario: { rim: "#c49a6c", face: "#082c17", inner: "#104d29", icon: "#c1dc7e", ribbon: "#8a6440" },
};

const LOCKED = { rim: "#8c9995", face: "#d7dedb", inner: "#eaeeec", icon: "#8c9995", ribbon: "#b9c4c0" };
const LOCKED_DARK = { rim: "#4d5956", face: "#2c3635", inner: "#3b4645", icon: "#5f6c68", ribbon: "#3b4645" };

function polygon(points: number, outer: number, inner: number, rot = -90) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rot + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${(60 + r * Math.cos(a)).toFixed(2)},${(60 + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function scallop(bumps: number, r: number, depth: number) {
  let d = "";
  for (let i = 0; i <= 360; i += 3) {
    const a = (i * Math.PI) / 180;
    const rr = r + depth * Math.cos(bumps * a);
    d += `${i === 0 ? "M" : "L"}${(60 + rr * Math.cos(a)).toFixed(2)},${(60 + rr * Math.sin(a)).toFixed(2)}`;
  }
  return d + "Z";
}

const SHAPES: Record<Rarity, { outer: string; face: string; kind: "path" | "poly" }> = {
  comum: { outer: scallop(16, 50, 3.2), face: scallop(16, 42, 2.2), kind: "path" },
  raro: { outer: polygon(3, 54, 54, -90), face: polygon(3, 45, 45, -90), kind: "poly" },
  epico: {
    outer: "M60 6 L104 20 V58 C104 84 86 102 60 114 C34 102 16 84 16 58 V20 Z",
    face: "M60 15 L96 26 V58 C96 79 81 94 60 104 C39 94 24 79 24 58 V26 Z",
    kind: "path",
  },
  lendario: { outer: polygon(12, 56, 46), face: "", kind: "poly" },
};

const RIBBONS = "M40 86 L30 118 L41 111 L48 119 L54 90 Z M80 86 L90 118 L79 111 L72 119 L66 90 Z";

/**
 * Silhueta do selo (com as fitas, quando tem) como imagem de máscara.
 * Serve para o brilho correr só por dentro do formato, e não num círculo.
 */
export function badgeSilhouette(rarity: Rarity) {
  const shape = SHAPES[rarity];
  const body = shape.kind === "poly" ? `<polygon points='${shape.outer}'/>` : `<path d='${shape.outer}'/>`;
  const ribbons = rarity === "epico" || rarity === "lendario" ? `<path d='${RIBBONS}'/>` : "";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>${ribbons}${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function BadgeEmblem({
  icon,
  rarity,
  unlocked,
  size = 88,
  dark = false,
  className,
}: {
  icon: string;
  rarity: Rarity;
  unlocked: boolean;
  size?: number;
  dark?: boolean;
  className?: string;
}) {
  const c = unlocked ? PALETTE[rarity] : dark ? LOCKED_DARK : LOCKED;
  const shape = SHAPES[rarity];
  const Icon = ICONS[icon] ?? Star;
  const uid = React.useId().replace(/:/g, "");

  return (
    <span className={cn("relative block shrink-0", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden className="block overflow-visible">
        <defs>
          <radialGradient id={`luz-${uid}`} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#fff" stopOpacity={unlocked ? 0.35 : 0.15} />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Fitas penduradas atrás dos selos maiores */}
        {(rarity === "epico" || rarity === "lendario") && (
          <g fill={c.ribbon ?? c.rim}>
            <path d="M40 86 L30 118 L41 111 L48 119 L54 90 Z" />
            <path d="M80 86 L90 118 L79 111 L72 119 L66 90 Z" />
          </g>
        )}

        {shape.kind === "poly" ? (
          <polygon points={shape.outer} fill={c.rim} />
        ) : (
          <path d={shape.outer} fill={c.rim} />
        )}

        {rarity === "lendario" ? (
          <>
            <circle cx="60" cy="60" r="40" fill={c.face} />
            <circle cx="60" cy="60" r="31" fill={c.inner} />
            {/* Louros */}
            <g fill="none" stroke={unlocked ? "#a8cc54" : c.icon} strokeWidth="2.4" strokeLinecap="round">
              <path d="M36 76 C27 64 28 48 38 38" />
              <path d="M84 76 C93 64 92 48 82 38" />
            </g>
            <g fill={unlocked ? "#a8cc54" : c.icon}>
              {[0, 1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  <ellipse cx={31 + i * 1.2} cy={70 - i * 9} rx="4.2" ry="2" transform={`rotate(${-50 + i * 14} ${31 + i * 1.2} ${70 - i * 9})`} />
                  <ellipse cx={89 - i * 1.2} cy={70 - i * 9} rx="4.2" ry="2" transform={`rotate(${50 - i * 14} ${89 - i * 1.2} ${70 - i * 9})`} />
                </React.Fragment>
              ))}
            </g>
          </>
        ) : shape.kind === "poly" ? (
          <>
            <polygon points={shape.face} fill={c.face} />
            <polygon points={polygon(3, 36, 36, -90)} fill={c.inner} />
          </>
        ) : (
          <>
            <path d={shape.face} fill={c.face} />
            {rarity === "comum" ? (
              <circle cx="60" cy="60" r="32" fill={c.inner} />
            ) : (
              <path d="M60 25 L88 33 V58 C88 75 76 87 60 95 C44 87 32 75 32 58 V33 Z" fill={c.inner} />
            )}
          </>
        )}

        {/* Costura tracejada, como num patch bordado */}
        <circle
          cx="60"
          cy="60"
          r={rarity === "lendario" ? 36 : 38}
          fill="none"
          stroke={c.icon}
          strokeOpacity={unlocked ? 0.28 : 0.2}
          strokeWidth="1.2"
          strokeDasharray="3 3.5"
          display={rarity === "raro" || rarity === "epico" ? "none" : undefined}
        />
        <circle cx="60" cy="60" r="56" fill={`url(#luz-${uid})`} />
      </svg>

      <Icon
        aria-hidden
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: size * 0.3,
          height: size * 0.3,
          color: c.icon,
          marginTop: rarity === "epico" ? -size * 0.03 : rarity === "raro" ? size * 0.03 : 0,
          opacity: unlocked ? 1 : 0.55,
        }}
        strokeWidth={2.2}
      />

      {!unlocked && (
        <span
          className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full bg-slate-700 text-white dark:bg-slate-300 dark:text-slate-900 ring-2 ring-background"
          style={{ width: size * 0.3, height: size * 0.3 }}
        >
          <Lock style={{ width: size * 0.15, height: size * 0.15 }} strokeWidth={2.5} />
        </span>
      )}
    </span>
  );
}
