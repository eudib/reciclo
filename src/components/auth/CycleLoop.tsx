"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface LoopItem {
  id: string;
  title: string;
  photo: string;
  neighborhood: string;
}

// O mesmo "infinito" da logo, desenhado em duas curvas que se cruzam no meio.
const LOOP_PATH =
  "M300,150 C370,52 540,40 548,150 C556,262 372,250 300,150 C228,50 44,38 52,150 C60,262 230,248 300,150 Z";
const LAP_SECONDS = 36;

export function CycleLoop({ items }: { items: LoopItem[] }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<LoopItem | null>(null);
  const [tick, setTick] = useState(0);

  // Sem item em foco, a legenda vai passando pelos anúncios.
  useEffect(() => {
    if (hovered || items.length === 0) return;
    const t = setInterval(() => setTick((n) => n + 1), 3600);
    return () => clearInterval(t);
  }, [hovered, items.length]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (reduceMotion || hovered) svg.pauseAnimations();
    else svg.unpauseAnimations();
  }, [reduceMotion, hovered]);

  const caption = hovered ?? items[tick % Math.max(items.length, 1)];

  return (
    <div className="w-full">
      <svg
        ref={svgRef}
        viewBox="0 0 600 300"
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Objetos doados circulando pelo símbolo de infinito do ReCiclo"
      >
        <defs>
          <clipPath id="loop-photo">
            <circle r="25" />
          </clipPath>
        </defs>

        {/* Trilho */}
        <path d={LOOP_PATH} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="30" strokeLinejoin="round" />
        <path
          d={LOOP_PATH}
          fill="none"
          className="text-lime-400"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
        >
          {!reduceMotion && (
            <animate attributeName="stroke-dashoffset" from="0" to="-120" dur="4s" repeatCount="indefinite" />
          )}
        </path>
        <path id="loop-track" d={LOOP_PATH} fill="none" stroke="none" />

        {items.map((item, i) => {
          const isActive = hovered?.id === item.id;
          return (
            <g
              key={item.id}
              tabIndex={0}
              role="button"
              aria-label={`${item.title}, ${item.neighborhood}`}
              className="cursor-pointer outline-none"
              onMouseEnter={() => setHovered(item)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(item)}
              onBlur={() => setHovered(null)}
            >
              <animateMotion
                dur={`${LAP_SECONDS}s`}
                repeatCount="indefinite"
                begin={`-${(LAP_SECONDS / items.length) * i}s`}
                calcMode="paced"
              >
                <mpath href="#loop-track" />
              </animateMotion>
              <g
                style={{
                  transform: `scale(${isActive ? 1.35 : 1})`,
                  transition: "transform 260ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                <circle r="29" className={isActive ? "fill-lime-400" : "fill-[#f1f4f1]"} />
                <image
                  href={item.photo.replace("w=800", "w=120")}
                  x="-25"
                  y="-25"
                  width="50"
                  height="50"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#loop-photo)"
                />
              </g>
            </g>
          );
        })}
      </svg>

      <div className="mt-6 h-12 overflow-hidden" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {caption && (
            <motion.p
              key={caption.id + (hovered ? "-h" : "")}
              initial={{ y: reduceMotion ? 0 : 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: reduceMotion ? 0 : -18, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="text-[15px] leading-snug"
            >
              <span className="text-slate-400">Esperando dono no {caption.neighborhood}</span>
              <span className="block font-semibold text-white truncate">{caption.title}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
