"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useTheme } from "@/components/theme/ThemeProvider";
import { BadgeEmblem, badgeSilhouette } from "./BadgeEmblem";
import { BadgeState, RARITY, levelFor } from "@/lib/badges";
import { cn } from "@/lib/utils";

type Filter = "todos" | "conquistados" | "bloqueados";

const RARITY_TEXT: Record<string, string> = {
  comum: "text-kraft-600 dark:text-kraft-300",
  raro: "text-reusa-700 dark:text-reusa-300",
  epico: "text-lime-700 dark:text-lime-300",
  lendario: "text-kraft-600 dark:text-kraft-200",
};

const SHELF_MAX = 7;

function ratio(b: BadgeState) {
  return Math.min(1, b.current / b.def.goal);
}

function missing(b: BadgeState) {
  const left = Math.max(0, b.def.goal - b.current);
  return `${left.toLocaleString("pt-BR")} ${b.def.unit}`;
}

/**
 * Faixa de selos do perfil. "own" mostra missões e o que falta; "public" mostra
 * só o que a pessoa já conquistou, para quem está avaliando se ela é confiável.
 */
export function BadgeCollection({
  userId,
  badges,
  mode = "own",
}: {
  userId: string;
  badges: BadgeState[];
  mode?: "own" | "public";
}) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  const reduceMotion = useReducedMotion();
  const own = mode === "own";
  const [isOpen, setIsOpen] = useState(false);
  const [detail, setDetail] = useState<BadgeState | null>(null);
  const [fresh, setFresh] = useState<BadgeState[]>([]);

  const unlocked = useMemo(
    () => badges.filter((b) => b.unlocked).sort((a, b) => RARITY[b.def.rarity].xp - RARITY[a.def.rarity].xp),
    [badges]
  );
  const xp = unlocked.reduce((acc, b) => acc + RARITY[b.def.rarity].xp, 0);
  const lvl = levelFor(xp);
  const lvlRatio = lvl.next ? (xp - lvl.floor) / (lvl.next - lvl.floor) : 1;

  const quest = useMemo(
    () => badges.filter((b) => !b.unlocked && !b.def.limited).sort((a, b) => ratio(b) - ratio(a))[0] ?? null,
    [badges]
  );

  // Selo conquistado desde a última visita ao próprio perfil ganha comemoração.
  useEffect(() => {
    if (!own) return;
    const key = `reciclo_selos_vistos_${userId}`;
    const ids = unlocked.map((b) => b.def.id);
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) {
        localStorage.setItem(key, JSON.stringify(ids));
        return;
      }
      const seen: string[] = JSON.parse(raw);
      const news = unlocked.filter((b) => !seen.includes(b.def.id));
      if (news.length) setFresh(news);
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {}
  }, [own, userId, unlocked]);

  const openCollection = (b: BadgeState | null = null) => {
    setDetail(b);
    setIsOpen(true);
  };

  const shelf = unlocked.slice(0, SHELF_MAX);
  const extra = unlocked.length - shelf.length;

  return (
    <section className="mt-10" aria-labelledby={`selos-${mode}`}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={`selos-${mode}`} className="text-2xl font-extrabold text-slate-950 dark:text-white">
            Selos
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-slate-100">Nível {lvl.level}</span> · {lvl.title}
            <span className="tabular"> · {unlocked.length} de {badges.length} selos</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCollection()}
          className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-reusa-700 dark:text-reusa-300 hover:underline underline-offset-4"
        >
          {own ? "Ver coleção" : "Ver todos"} <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {own && (
        <LevelBar ratio={lvlRatio} className="mt-3 max-w-md" label="Progresso para o próximo nível" />
      )}

      {/* Comemoração compacta de selo novo */}
      <AnimatePresence>
        {own && fresh.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
            role="status"
          >
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-reusa-950 text-white pl-3 pr-2 py-2.5">
              <span className="relative shrink-0">
                {!reduceMotion && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-[-40%]"
                    style={{
                      background:
                        "repeating-conic-gradient(from 0deg, rgba(168,204,84,0.6) 0deg 6deg, transparent 6deg 26deg)",
                      maskImage: "radial-gradient(circle, #000 25%, transparent 68%)",
                      WebkitMaskImage: "radial-gradient(circle, #000 25%, transparent 68%)",
                    }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                  />
                )}
                <motion.span
                  className="relative block"
                  initial={{ scale: reduceMotion ? 1 : 0.2, rotate: reduceMotion ? 0 : -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
                >
                  <BadgeEmblem icon={fresh[0].def.icon} rarity={fresh[0].def.rarity} unlocked size={44} />
                </motion.span>
              </span>
              <p className="flex-1 min-w-0 text-sm">
                <span className="inline-flex items-center gap-1 font-semibold text-lime-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {fresh.length === 1 ? "Selo novo:" : `${fresh.length} selos novos:`}
                </span>{" "}
                <span className="font-semibold">{fresh[0].def.name}</span>
                <span className="text-slate-300"> · +{fresh.reduce((a, b) => a + RARITY[b.def.rarity].xp, 0)} XP</span>
              </p>
              <button
                type="button"
                onClick={() => setFresh([])}
                aria-label="Fechar aviso"
                className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prateleira dos conquistados */}
      {unlocked.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Nenhum selo ainda.</p>
      ) : (
        <ul className="mt-4 flex flex-wrap items-center gap-1.5">
          {shelf.map((b) => (
            <li key={b.def.id}>
              <button
                type="button"
                onClick={() => openCollection(b)}
                title={b.def.name}
                aria-label={`${b.def.name}, ${RARITY[b.def.rarity].label}`}
                className="block rounded-lg p-1 hover:bg-white dark:hover:bg-slate-900 transition-colors"
              >
                <TiltEmblem state={b} dark={dark} size={52} />
              </button>
            </li>
          ))}
          {extra > 0 && (
            <li>
              <button
                type="button"
                onClick={() => openCollection()}
                className="h-12 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold tabular text-slate-700 dark:text-slate-300 hover:border-slate-500"
              >
                +{extra}
              </button>
            </li>
          )}
        </ul>
      )}

      {/* Próxima missão em uma linha */}
      {own && quest && (
        <button
          type="button"
          onClick={() => openCollection(quest)}
          className="group mt-3 flex items-center gap-3 max-w-md w-full text-left rounded-lg px-1 py-1.5 hover:bg-white dark:hover:bg-slate-900 transition-colors"
        >
          <BadgeEmblem icon={quest.def.icon} rarity={quest.def.rarity} unlocked={false} dark={dark} size={32} />
          <span className="flex-1 min-w-0">
            <span className="block text-sm text-slate-700 dark:text-slate-300 truncate">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Próxima missão:</span> {quest.def.name}, falta{" "}
              {missing(quest)}
            </span>
            <ProgressBar value={ratio(quest)} className="mt-1" />
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
        </button>
      )}

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={detail ? detail.def.name : own ? "Coleção de selos" : "Selos conquistados"}
        maxWidth={detail ? "md" : "2xl"}
      >
        {detail ? (
          <BadgeDetail
            state={detail}
            dark={dark}
            own={own}
            onBack={() => setDetail(null)}
            onClose={() => setIsOpen(false)}
          />
        ) : (
          <CollectionGrid
            badges={own ? badges : unlocked}
            own={own}
            dark={dark}
            xp={xp}
            lvl={lvl}
            lvlRatio={lvlRatio}
            onPick={setDetail}
          />
        )}
      </Modal>
    </section>
  );
}

function CollectionGrid({
  badges,
  own,
  dark,
  xp,
  lvl,
  lvlRatio,
  onPick,
}: {
  badges: BadgeState[];
  own: boolean;
  dark: boolean;
  xp: number;
  lvl: ReturnType<typeof levelFor>;
  lvlRatio: number;
  onPick: (b: BadgeState) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("todos");
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const visible = useMemo(() => {
    const list = badges.filter((b) =>
      filter === "todos" ? true : filter === "conquistados" ? b.unlocked : !b.unlocked
    );
    return [...list].sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || ratio(b) - ratio(a));
  }, [badges, filter]);

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "todos", label: "Todos", count: badges.length },
    { id: "conquistados", label: "Conquistados", count: unlockedCount },
    { id: "bloqueados", label: "Para conquistar", count: badges.length - unlockedCount },
  ];

  return (
    <div className="pt-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="text-slate-900 dark:text-slate-100">
          <span className="font-bold">Nível {lvl.level}</span>
          <span className="text-slate-500 dark:text-slate-400"> · {lvl.title}</span>
        </p>
        <p className="text-xs tabular text-slate-500 dark:text-slate-400">{xp.toLocaleString("pt-BR")} XP</p>
      </div>
      <LevelBar ratio={lvlRatio} className="mt-2" label="Progresso para o próximo nível" />
      {own && (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular">
          {lvl.next
            ? `Faltam ${(lvl.next - xp).toLocaleString("pt-BR")} XP para ${lvl.nextTitle}`
            : "Nível máximo. O bairro agradece."}
        </p>
      )}

      {own && (
        <div role="tablist" aria-label="Filtrar selos" className="mt-5 flex w-full p-1 rounded-lg bg-slate-100 dark:bg-slate-800/70">
          {filters.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "relative flex-1 px-2 h-9 rounded-md text-[13px] sm:text-sm whitespace-nowrap transition-colors",
                filter === f.id
                  ? "text-slate-950 dark:text-white font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              )}
            >
              {filter === f.id && (
                <motion.span
                  layoutId="selos-filtro"
                  className="absolute inset-0 rounded-md bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(33,43,43,0.12)]"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">
                {f.label} <span className="tabular opacity-60">{f.count}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      <ul className="mt-5 grid grid-cols-3 sm:grid-cols-4 gap-x-2 gap-y-4 max-h-[52vh] overflow-y-auto -mx-1 px-1 pb-1">
        {visible.map((b, i) => (
          <motion.li
            key={b.def.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: reduceMotion ? 0 : Math.min(i * 0.02, 0.25) }}
          >
            <button
              type="button"
              onClick={() => onPick(b)}
              className="group w-full flex flex-col items-center text-center rounded-lg px-1 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              <TiltEmblem state={b} dark={dark} size={68} />
              <span
                className={cn(
                  "mt-2 text-[13px] font-semibold leading-tight",
                  b.unlocked ? "text-slate-900 dark:text-slate-100" : "text-slate-600 dark:text-slate-400"
                )}
              >
                {b.def.name}
              </span>
              <span className={cn("text-[11px] font-medium", RARITY_TEXT[b.def.rarity])}>
                {RARITY[b.def.rarity].label}
              </span>
              {own && !b.unlocked && !b.def.limited && (
                <span className="mt-1.5 w-full max-w-[6.5rem]">
                  <ProgressBar value={ratio(b)} />
                  <span className="mt-0.5 block text-[10px] tabular text-slate-500 dark:text-slate-400">
                    {Math.min(b.current, b.def.goal).toLocaleString("pt-BR")}/{b.def.goal.toLocaleString("pt-BR")}
                  </span>
                </span>
              )}
              {own && !b.unlocked && b.def.limited && (
                <span className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">Edição limitada</span>
              )}
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function LevelBar({ ratio: r, className, label }: { ratio: number; className?: string; label: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <div
      className={cn("h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(r * 100)}
      aria-label={label}
    >
      <motion.div
        className="h-full origin-left rounded-full bg-gradient-to-r from-reusa-600 to-lime-400"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: r }}
        viewport={{ once: true }}
        transition={{ duration: reduceMotion ? 0 : 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      />
    </div>
  );
}

function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("block h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden", className)}>
      <motion.span
        className="block h-full origin-left rounded-full bg-reusa-600 dark:bg-reusa-400"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: Math.max(value, 0.02) }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      />
    </span>
  );
}

/**
 * Selo conquistado inclina na direção do mouse e o brilho corre pela superfície.
 * O brilho usa a silhueta do selo como máscara, então acompanha o recorte de cada formato.
 */
function TiltEmblem({ state, dark, size }: { state: BadgeState; dark: boolean; size: number }) {
  const reduceMotion = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [14, -14]), { stiffness: 300, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 300, damping: 20 });
  const shineX = useTransform(mx, [0, 1], ["100%", "0%"]);
  const interactive = state.unlocked && !reduceMotion;
  const mask = badgeSilhouette(state.def.rarity);
  const [hot, setHot] = useState(false);

  return (
    <motion.span
      className="relative inline-block [perspective:500px]"
      onPointerEnter={() => interactive && setHot(true)}
      onPointerMove={(e) => {
        if (!interactive) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        setHot(false);
        mx.set(0.5);
        my.set(0.5);
      }}
    >
      {/* Caixa do tamanho exato do selo: a máscara do brilho não pode esticar */}
      <motion.span
        className="relative block leading-none"
        style={{
          width: size,
          height: size,
          ...(interactive ? { rotateX, rotateY, transformStyle: "preserve-3d" as const } : {}),
        }}
      >
        <BadgeEmblem
          icon={state.def.icon}
          rarity={state.def.rarity}
          unlocked={state.unlocked}
          dark={dark}
          size={size}
        />
        {interactive && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            initial={false}
            animate={{ opacity: hot ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            style={{
              backgroundImage:
                "linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.55) 50%, transparent 62%)",
              backgroundSize: "260% 100%",
              backgroundPositionX: shineX,
              maskImage: mask,
              WebkitMaskImage: mask,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
            }}
          />
        )}
      </motion.span>
    </motion.span>
  );
}

function BadgeDetail({
  state,
  dark,
  own,
  onBack,
  onClose,
}: {
  state: BadgeState;
  dark: boolean;
  own: boolean;
  onBack: () => void;
  onClose: () => void;
}) {
  const { def } = state;
  const reduceMotion = useReducedMotion();
  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" /> Todos os selos
      </button>

      <div className="mt-3 flex flex-col items-center text-center">
        <motion.span
          initial={{ scale: reduceMotion ? 1 : 0.6, rotate: reduceMotion ? 0 : -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 16 }}
          className="group"
        >
          <TiltEmblem state={state} dark={dark} size={128} />
        </motion.span>
        <p className={cn("mt-4 text-sm font-semibold", RARITY_TEXT[def.rarity])}>
          {RARITY[def.rarity].label} · +{RARITY[def.rarity].xp} XP
        </p>
        <p className="mt-2 text-[15px] text-slate-700 dark:text-slate-300 max-w-xs">{def.description}</p>
      </div>

      <div className="mt-6 rounded-lg bg-slate-100 dark:bg-slate-800/70 p-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {state.unlocked ? "Como foi conquistado" : "Como desbloquear"}
        </p>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{def.howTo}</p>

        {state.unlocked ? (
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-reusa-700 dark:text-reusa-300">
            <Check className="w-4 h-4" strokeWidth={3} /> Conquistado
          </p>
        ) : def.limited ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Edição limitada: só contas criadas nesse período recebem o selo.
          </p>
        ) : own ? (
          <div className="mt-3">
            <div className="flex justify-between text-xs tabular text-slate-600 dark:text-slate-400 mb-1.5">
              <span>
                {Math.min(state.current, def.goal).toLocaleString("pt-BR")} de {def.goal.toLocaleString("pt-BR")} {def.unit}
              </span>
              <span>{Math.round(ratio(state) * 100)}%</span>
            </div>
            <ProgressBar value={ratio(state)} />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Falta {missing(state)}.</p>
          </div>
        ) : null}
      </div>

      {own && !state.unlocked && !def.limited && def.cta && (
        <Link
          href={def.cta.href}
          onClick={onClose}
          className="mt-5 flex items-center justify-center gap-2 w-full h-11 rounded-lg font-semibold text-sm bg-reusa-700 text-white hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 dark:hover:bg-reusa-200 transition-colors"
        >
          {def.cta.label} <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
