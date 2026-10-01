"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Loader2, Plus, Sparkles } from "lucide-react";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getListings, getReviewTickets } from "@/lib/db/storage";
import type { Listing, ProfessionalReviewTicket } from "@/lib/db/types";
import { Button } from "@/components/ui/Button";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { ReviewDemo } from "@/components/review/ReviewDemo";
import { NewReviewPanel } from "@/components/review/NewReviewPanel";
import { AI_ERROR_TEXT, AIErrorKind, resolveReviewWithAI } from "@/lib/ai/client";
import { cn, formatDate } from "@/lib/utils";

const DECISION: Record<string, { label: string; cls: string }> = {
  aceita: { label: "Aceita", cls: "bg-lime-200 text-lime-950 dark:bg-lime-400/20 dark:text-lime-200" },
  ajustada: { label: "Ajustada", cls: "bg-sky-100 text-sky-900 dark:bg-sky-400/15 dark:text-sky-200" },
  mantida: { label: "Laudo mantido", cls: "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200" },
  pendente: { label: "Esperando a IA", cls: "bg-kraft-200 text-kraft-900 dark:bg-kraft-600/30 dark:text-kraft-100" },
};

export default function RevisoesPage() {
  const { user } = useAuthStore();
  const [tickets, setTickets] = useState<ProfessionalReviewTicket[] | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [running, setRunning] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, AIErrorKind | undefined>>({});
  const [preselect, setPreselect] = useState<string | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  // Um painel só por vez: fixo ao lado nas telas largas, abrível no celular
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("anuncio");
    if (q) {
      setPreselect(q);
      setFormOpen(true);
    }
  }, []);

  const load = async () => {
    if (!user) return;
    const [t, l] = await Promise.all([getReviewTickets(user.id), getListings()]);
    setTickets(t.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setListings(l);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const mine = useMemo(() => listings.filter((l) => l.ownerId === user?.id), [listings, user]);
  const pendingIds = new Set((tickets ?? []).filter((t) => t.status === "em_analise").map((t) => t.listingId));
  const reviewable = mine.filter((l) => !pendingIds.has(l.id) || l.id === preselect);

  const runReview = async (ticket: ProfessionalReviewTicket) => {
    setRunning(ticket.id);
    setErrors((e) => ({ ...e, [ticket.id]: undefined }));
    const r = await resolveReviewWithAI(ticket);
    setRunning(null);
    if (r.ok) load();
    else setErrors((e) => ({ ...e, [ticket.id]: r.error }));
  };

  const hasHistory = !!tickets && tickets.length > 0;

  return (
    <div>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-300 dark:border-slate-700">
        <div>
          <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">Revisões</h1>
          <p className="mt-3 text-[15px] text-slate-600 dark:text-slate-400 max-w-xl">
            Discorda do estado que o laudo deu? A IA olha as fotos de novo junto com a sua explicação e responde em
            segundos.
          </p>
        </div>
        <Button className="xl:hidden" onClick={() => setFormOpen((v) => !v)}>
          <Plus className="w-4 h-4" /> Pedir revisão
        </Button>
      </header>

      <div className="mt-8 grid xl:grid-cols-[minmax(0,1fr)_440px] 2xl:grid-cols-[minmax(0,1fr)_500px] gap-x-12 gap-y-8 items-start">
        <div className="min-w-0 space-y-10">
          {/* Sem histórico, o "como funciona" aparece aberto; com histórico, fica a um clique */}
          {!tickets ? null : !hasHistory || showDemo ? (
            <ReviewDemo />
          ) : (
            <button
              type="button"
              onClick={() => setShowDemo(true)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-reusa-700 dark:text-reusa-300"
            >
              Como a revisão funciona <ChevronDown className="w-4 h-4" />
            </button>
          )}

          {/* Formulário no celular e em telas médias */}
          <AnimatePresence initial={false}>
            {formOpen && !wide && user && (
              <motion.div
                className="xl:hidden overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
              >
                <NewReviewPanel user={user} listings={reviewable} preselectId={preselect} onDone={load} />
              </motion.div>
            )}
          </AnimatePresence>

          {!tickets ? (
            <div className="space-y-4 animate-pulse" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
              ))}
            </div>
          ) : hasHistory ? (
            <section aria-labelledby="historico">
              <h2 id="historico" className="text-2xl font-extrabold text-slate-950 dark:text-white">
                Suas revisões
              </h2>
              <ol className="mt-4 grid 2xl:grid-cols-2 gap-4">
                {tickets.map((t) => {
                  const listing = listings.find((l) => l.id === t.listingId);
                  const d = DECISION[t.status === "em_analise" ? "pendente" : t.decision ?? (t.status === "verificado" ? "aceita" : "mantida")];
                  return (
                    <motion.li
                      key={t.id}
                      layout
                      className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5"
                    >
                      <div className="flex items-start gap-4">
                        {listing && (
                          <img src={listing.photos[0]} alt="" className="w-20 h-16 rounded-md object-cover bg-slate-200 dark:bg-slate-800 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", d.cls)}>{d.label}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(t.createdAt)}</span>
                          </div>
                          <p className="mt-1 font-semibold leading-snug text-slate-900 dark:text-slate-100 line-clamp-2">
                            {t.listingTitle}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className={cn(t.finalCondition && t.finalCondition !== t.originalCondition && "opacity-50")}>
                          <ConditionTag condition={t.originalCondition} />
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden />
                        {t.finalCondition ? (
                          <ConditionTag condition={t.finalCondition} />
                        ) : (
                          <span className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                            você pediu {t.requestedCondition && <ConditionTag condition={t.requestedCondition} tilt={false} />}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        <span className="font-medium text-slate-800 dark:text-slate-200">Você: </span>
                        {t.reason}
                      </p>
                      {t.extraPhotos.length > 0 && (
                        <div className="mt-2 flex gap-1.5">
                          {t.extraPhotos.slice(0, 4).map((src, i) => (
                            <img key={i} src={src} alt={`Foto extra ${i + 1}`} className="w-10 h-10 rounded object-cover" />
                          ))}
                        </div>
                      )}

                      {t.status !== "em_analise" && t.expertNotes ? (
                        <p className="mt-3 flex gap-2 rounded-lg bg-slate-100 dark:bg-slate-800/70 p-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-reusa-700 dark:text-lime-300" />
                          <span>{t.expertNotes}</span>
                        </p>
                      ) : t.status === "em_analise" ? (
                        <div className="mt-4">
                          <Button size="sm" onClick={() => runReview(t)} disabled={running === t.id}>
                            {running === t.id ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" /> IA revisando
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4" /> Revisar agora com IA
                              </>
                            )}
                          </Button>
                          {errors[t.id] && (
                            <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-400">
                              {AI_ERROR_TEXT[errors[t.id]!]}
                            </p>
                          )}
                        </div>
                      ) : null}

                      {listing && (
                        <Link
                          href={`/explorar/${listing.id}`}
                          className="mt-3 inline-block text-sm font-medium text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
                        >
                          Ver anúncio
                        </Link>
                      )}
                    </motion.li>
                  );
                })}
              </ol>
            </section>
          ) : null}
        </div>

        {/* Formulário fixo ao lado nas telas largas */}
        <aside aria-label="Pedir revisão" className="hidden xl:block sticky top-8">
          {wide && user && <NewReviewPanel user={user} listings={reviewable} preselectId={preselect} onDone={load} />}
        </aside>
      </div>
    </div>
  );
}
