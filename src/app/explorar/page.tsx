"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import { SheetGrabber } from "@/components/ui/Modal";
import { getListings } from "@/lib/db/storage";
import { Listing } from "@/lib/db/types";
import {
  CATEGORIES,
  CONDITION_GRADE,
  CONDITION_TOKENS,
  ConditionState,
} from "@/lib/tokens";
import { Button } from "@/components/ui/Button";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { cn, formatDistance } from "@/lib/utils";

type SortKey = "recentes" | "proximos" | "condicao";

const SIZES = [
  { id: "todos", label: "Todos" },
  { id: "pequeno", label: "Pequeno" },
  { id: "medio", label: "Médio" },
  { id: "grande", label: "Grande" },
];

const DESTINATIONS = [
  { id: "todos", label: "Qualquer destino" },
  { id: "marketplace", label: "Para moradores" },
  { id: "institution", label: "Para instituições" },
];

const LOGISTICS_LABEL: Record<string, string> = {
  both: "Retirada ou entrega",
  delivery: "Só entrega",
  pickup: "Só retirada",
};

function itemSize(item: Listing) {
  return (
    item.aiReport?.estimatedSize ||
    (item.weightKg > 30 ? "grande" : item.weightKg > 8 ? "medio" : "pequeno")
  );
}

interface FilterState {
  category: string;
  condition: string;
  size: string;
  destination: string;
  maxDistanceKm: number;
}

/*
 * Um único jeito de marcar "selecionado" em todos os filtros:
 * fundo verde sutil + borda verde + texto forte. Nada de blocos invertidos,
 * que no tema escuro viram a coisa mais chamativa da tela.
 */
const selectedCls =
  "bg-reusa-50 border-reusa-600 text-reusa-900 font-semibold dark:bg-reusa-950/70 dark:border-reusa-500 dark:text-white";
const idleCls =
  "border-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70";

function FilterGroup({
  title,
  hint,
  aside,
  children,
}: {
  title: string;
  hint?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <div
      role="group"
      aria-labelledby={id}
      className="pt-5 first:pt-0 border-t first:border-t-0 border-slate-200 dark:border-slate-800"
    >
      <div className="flex items-baseline justify-between gap-2 mb-2.5">
        <span id={id} className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </span>
        {aside}
      </div>
      {hint && (
        <p className="-mt-1.5 mb-2.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
      {children}
    </div>
  );
}

function FilterFields({
  filters,
  set,
  categoryCounts,
  scope,
}: {
  filters: FilterState;
  set: (patch: Partial<FilterState>) => void;
  categoryCounts: Record<string, number>;
  /** Diferencia a lista do desktop da do celular, que podem existir ao mesmo tempo. */
  scope: string;
}) {
  const row = (active: boolean) =>
    cn(
      "w-full min-h-10 flex items-center justify-between gap-2 text-left px-3 rounded-lg border text-sm transition-colors",
      active ? selectedCls : idleCls
    );

  const chip = (active: boolean) =>
    cn(
      "min-h-9 px-3 rounded-lg border text-[13px] transition-colors",
      active
        ? selectedCls
        : "border-slate-300 text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500"
    );

  return (
    <div className="space-y-5">
      <FilterGroup title="Categoria">
        <div className="space-y-0.5">
          {[{ id: "todos", label: "Todas" }, ...CATEGORIES.map((c) => ({ id: c, label: c }))].map(
            (cat) => {
              const active = filters.category === cat.id;
              const count =
                cat.id === "todos"
                  ? Object.values(categoryCounts).reduce((acc, n) => acc + n, 0)
                  : categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  onClick={() => set({ category: cat.id })}
                  className={cn(
                    "relative w-full min-h-10 flex items-center justify-between gap-2 text-left px-3 rounded-lg text-sm transition-colors",
                    active
                      ? "text-reusa-900 font-semibold dark:text-white"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
                  )}
                  aria-pressed={active}
                >
                  {active && (
                    <motion.span
                      layoutId={`categoria-${scope}`}
                      aria-hidden
                      className="absolute inset-0 rounded-lg border bg-reusa-50 border-reusa-600 dark:bg-reusa-950/70 dark:border-reusa-500"
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    />
                  )}
                  <span className="relative">{cat.label}</span>
                  <span
                    className={cn(
                      "relative tabular text-xs",
                      active ? "text-reusa-800 dark:text-lime-300" : "text-slate-400 dark:text-slate-500"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </FilterGroup>

      <FilterGroup title="Estado mínimo" hint="Pelo laudo de cada anúncio.">
        <div className="flex flex-wrap gap-1.5">
          {(["todos", ...(Object.keys(CONDITION_TOKENS) as ConditionState[])] as string[]).map(
            (cond) => {
              const active = filters.condition === cond;
              return (
                <button
                  key={cond}
                  onClick={() => set({ condition: cond })}
                  aria-pressed={active}
                  className={chip(active)}
                >
                  {cond === "todos" ? "Qualquer um" : cond}
                </button>
              );
            }
          )}
        </div>
      </FilterGroup>

      <FilterGroup
        title="Distância"
        aside={
          <span className="text-sm tabular text-slate-700 dark:text-slate-300">
            até {filters.maxDistanceKm} km
          </span>
        }
      >
        <input
          type="range"
          min={1}
          max={50}
          value={filters.maxDistanceKm}
          onChange={(e) => set({ maxDistanceKm: Number(e.target.value) })}
          aria-label="Distância máxima em quilômetros"
          className="w-full h-6 accent-reusa-700 dark:accent-lime-400 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 tabular">
          <span>1 km</span>
          <span>50 km</span>
        </div>
      </FilterGroup>

      <FilterGroup title="Tamanho">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/70">
          {SIZES.map((porte) => {
            const active = filters.size === porte.id;
            return (
              <button
                key={porte.id}
                onClick={() => set({ size: porte.id })}
                aria-pressed={active}
                className={cn(
                  "min-h-9 rounded-md text-[13px] transition-colors",
                  active
                    ? "bg-white text-reusa-900 font-semibold ring-1 ring-reusa-600 dark:bg-reusa-950 dark:text-white dark:ring-reusa-500"
                    : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100"
                )}
              >
                {porte.label}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Destino da doação">
        <div className="space-y-0.5">
          {DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              onClick={() => set({ destination: dest.id })}
              className={row(filters.destination === dest.id)}
              aria-pressed={filters.destination === dest.id}
            >
              {dest.label}
            </button>
          ))}
        </div>
      </FilterGroup>
    </div>
  );
}

const DEFAULT_FILTERS: FilterState = {
  category: "todos",
  condition: "todos",
  size: "todos",
  destination: "todos",
  maxDistanceKm: 30,
};

export default function ExplorarPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortKey>("recentes");
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const sheetDrag = useDragControls();

  useEffect(() => {
    getListings().then((data) => {
      setListings(data.filter((l) => l.status === "disponivel"));
      setLoaded(true);
    });
  }, []);

  const setFilter = (patch: Partial<FilterState>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    listings.forEach((l) => (counts[l.category] = (counts[l.category] ?? 0) + 1));
    return counts;
  }, [listings]);

  const filteredListings = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const minGrade =
      filters.condition === "todos"
        ? 0
        : CONDITION_GRADE[filters.condition as ConditionState] ?? 0;

    return listings
      .filter((item) => {
        if (term) {
          const hay = `${item.title} ${item.description} ${item.category}`.toLowerCase();
          if (!hay.includes(term)) return false;
        }
        if (filters.category !== "todos" && item.category !== filters.category) return false;
        if ((CONDITION_GRADE[item.condition] ?? 0) < minGrade) return false;
        if (filters.size !== "todos" && itemSize(item) !== filters.size) return false;
        if (filters.destination !== "todos" && item.destinationType !== filters.destination)
          return false;
        if ((item.distanceKm ?? 3) > filters.maxDistanceKm) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "proximos") return (a.distanceKm ?? 3) - (b.distanceKm ?? 3);
        if (sortBy === "condicao")
          return (CONDITION_GRADE[b.condition] || 0) - (CONDITION_GRADE[a.condition] || 0);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [listings, searchTerm, filters, sortBy]);

  const activeFilterCount =
    (filters.category !== "todos" ? 1 : 0) +
    (filters.condition !== "todos" ? 1 : 0) +
    (filters.size !== "todos" ? 1 : 0) +
    (filters.destination !== "todos" ? 1 : 0) +
    (filters.maxDistanceKm < 30 ? 1 : 0);

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchTerm("");
    setSortBy("recentes");
  };

  const count = filteredListings.length;

  return (
    <div>
      {/* Título: a tipografia faz o trabalho do banner */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 sm:pb-6 sm:border-b border-slate-300 dark:border-slate-700">
        <div>
          <h1 className="text-[40px] sm:text-6xl font-extrabold leading-[0.9] text-slate-950 dark:text-white">
            Perto de você
          </h1>
          <p className="mt-3 text-[15px] text-slate-600 dark:text-slate-400 max-w-md">
            {loaded
              ? count === 1
                ? "1 objeto esperando um novo dono."
                : `${count} objetos esperando um novo dono.`
              : "Carregando anúncios..."}{" "}
            Tudo é doado: você só paga o frete se quiser receber em casa.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 shrink-0">
          <span>Ordenar por</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-9 rounded-full sm:rounded-md border-0 sm:border border-slate-300 dark:border-slate-700 bg-[var(--fill)] sm:bg-white sm:dark:bg-slate-900 px-3 sm:px-2 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
          >
            <option value="recentes">Mais recentes</option>
            <option value="proximos">Mais perto</option>
            <option value="condicao">Melhor estado</option>
          </select>
        </label>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-x-10 sm:pt-6">
        {/* Filtros (desktop) */}
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-8">
            <FilterFields filters={filters} set={setFilter} categoryCounts={categoryCounts} scope="desktop" />
            {activeFilterCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="mt-6 text-sm font-medium text-reusa-700 dark:text-reusa-300 underline underline-offset-4 decoration-1 hover:decoration-2"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </aside>

        <section aria-label="Anúncios">
          {/* No celular a busca gruda no topo, logo abaixo da barra, como no iOS */}
          <div className="flex gap-2 mb-6 sm:mb-8 sticky top-[calc(env(safe-area-inset-top)+3rem)] sm:static z-20 -mx-4 px-4 py-2 sm:m-0 sm:p-0 bg-background sm:bg-transparent">
            <div className="relative flex-1">
              <Search className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
              <input
                type="search"
                placeholder="Sofá, geladeira, furadeira..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Buscar objetos"
                className="w-full h-11 sm:h-12 rounded-xl sm:rounded-lg border-0 sm:border border-slate-300 dark:border-slate-700 bg-[var(--fill)] sm:bg-white sm:dark:bg-slate-900 pl-10 pr-10 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-reusa-700 focus:ring-1 focus:ring-reusa-700 dark:focus:border-reusa-300 dark:focus:ring-reusa-300 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  aria-label="Limpar busca"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              aria-label="Filtros"
              className="press lg:hidden relative flex items-center justify-center gap-2 w-11 sm:w-auto sm:px-4 h-11 sm:h-12 rounded-xl sm:rounded-lg border-0 sm:border border-slate-300 dark:border-slate-700 bg-[var(--fill)] sm:bg-white sm:dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <SlidersHorizontal className="w-[18px] h-[18px] sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Filtros</span>
              {activeFilterCount > 0 && (
                <span className="tabular min-w-5 h-5 px-1 rounded-full sm:rounded absolute -top-1 -right-1 sm:static bg-reusa-700 dark:bg-reusa-300 text-white dark:text-reusa-950 text-xs font-semibold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {!loaded ? (
            <ul aria-hidden className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[2200px]:grid-cols-5 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="animate-pulse">
                  <div className="aspect-[4/3] rounded-lg bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-6 h-4 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                </li>
              ))}
            </ul>
          ) : count === 0 ? (
            <div className="py-16 max-w-sm">
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                Nada com esses filtros.
              </h2>
              <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
                Aumente a distância ou tire algum filtro. Anúncios novos aparecem todo dia.
              </p>
              <Button variant="outline" onClick={handleResetFilters} className="mt-5">
                Limpar filtros
              </Button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[2200px]:grid-cols-5 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10">
              <AnimatePresence initial={false}>
                {filteredListings.map((item) => {
                  const isInstitution = item.destinationType === "institution";
                  return (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={{ duration: 0.2 }}
                    >
                      <Link href={`/explorar/${item.id}`} className="press group block rounded-lg">
                        <div className="relative">
                          <div className="aspect-square sm:aspect-[4/3] w-full overflow-hidden rounded-2xl sm:rounded-lg bg-slate-200 dark:bg-slate-800">
                            <img
                              src={item.photos[0]}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                            />
                          </div>

                          {isInstitution && (
                            <span className="absolute top-2 sm:top-3 -right-1 rotate-2 px-2 sm:px-2.5 py-0.5 sm:py-1 bg-lime-300/95 text-lime-950 text-[11px] sm:text-xs font-semibold">
                              Para instituição
                            </span>
                          )}

                          <ConditionTag
                            condition={item.condition}
                            compactOnMobile
                            className="absolute -bottom-3 left-2 sm:left-3 origin-[10px_50%] group-hover:animate-tag-swing"
                          />
                        </div>

                        <div className="pt-5 sm:pt-6">
                          <h3 className="text-[15px] sm:text-[17px] font-semibold leading-snug text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:underline decoration-1 underline-offset-4">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-[13px] sm:text-sm text-slate-600 dark:text-slate-400 truncate">
                            {item.neighborhood}, a {formatDistance(item.distanceKm ?? 2.5)}
                          </p>
                          <p className="text-[13px] sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                            {LOGISTICS_LABEL[item.logisticsType] ?? "Retirada"}
                          </p>
                        </div>
                      </Link>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </div>

      {/* Filtros (mobile) */}
      <AnimatePresence>
        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-slate-950/45"
              onClick={() => setIsMobileFiltersOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
              drag="y"
              dragControls={sheetDrag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 600) setIsMobileFiltersOpen(false);
              }}
              className="relative z-10 w-full bg-[var(--sheet)] rounded-t-[28px] max-h-[88dvh] flex flex-col shadow-[0_-10px_40px_-12px_rgba(0,0,0,0.3)]"
            >
              <div className="touch-none" onPointerDown={(e) => sheetDrag.start(e)}>
                <SheetGrabber />
                <div className="flex items-center justify-between px-5 pt-1 pb-3">
                  <h2 className="text-[26px] font-extrabold text-slate-900 dark:text-slate-100">
                    Filtros
                  </h2>
                  <button
                    onClick={() => setIsMobileFiltersOpen(false)}
                    aria-label="Fechar filtros"
                    className="press w-9 h-9 grid place-items-center rounded-full bg-[var(--fill)] text-slate-600 dark:text-slate-300"
                  >
                    <X className="w-[18px] h-[18px]" strokeWidth={2.25} />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto overscroll-contain px-5 pb-5">
                <FilterFields filters={filters} set={setFilter} categoryCounts={categoryCounts} scope="mobile" />
              </div>

              <div className="flex gap-2 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-0.5px_0_var(--hairline)]">
                <Button variant="secondary" size="lg" onClick={handleResetFilters} className="flex-1 rounded-full">
                  Limpar
                </Button>
                <Button size="lg" onClick={() => setIsMobileFiltersOpen(false)} className="flex-[2] rounded-full">
                  {count === 1 ? "Ver 1 objeto" : `Ver ${count} objetos`}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
