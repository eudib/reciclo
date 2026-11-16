"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ImagePlus, RotateCcw, Sparkles, X } from "lucide-react";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { Button } from "@/components/ui/Button";
import { useImageDropPaste } from "@/components/ui/ImageDropZone";
import { compressImage, ImageError } from "@/lib/images";
import { createReviewTicket } from "@/lib/db/storage";
import type { Listing, ProfessionalReviewTicket, User } from "@/lib/db/types";
import { CONDITION_TOKENS, ConditionState } from "@/lib/tokens";
import { AI_ERROR_TEXT, AIErrorKind, resolveReviewWithAI } from "@/lib/ai/client";
import { cn } from "@/lib/utils";

const CONDITIONS = Object.keys(CONDITION_TOKENS) as ConditionState[];

const SUGESTOES = [
  "A mancha da foto é sombra ou reflexo.",
  "A foto não mostra o lado que está bom.",
  "Já consertei o defeito que aparece.",
  "Uso há pouco tempo, quase não tem marcas.",
];

type Phase = "form" | "analisando" | "resultado" | "erro";

export function NewReviewPanel({
  user,
  listings,
  preselectId,
  onDone,
}: {
  user: User;
  listings: Listing[];
  preselectId?: string;
  onDone: (ticket: ProfessionalReviewTicket) => void;
}) {
  const reduce = useReducedMotion();
  const [listingId, setListingId] = useState(preselectId ?? listings[0]?.id ?? "");
  const [phase, setPhase] = useState<Phase>("form");
  // Com a revisão pendente o anúncio sai de `listings`; guarda o do pedido em andamento
  const [sentListing, setSentListing] = useState<Listing | null>(null);
  const listing = listings.find((l) => l.id === listingId) ?? (phase === "form" ? null : sentListing);
  const [wanted, setWanted] = useState<ConditionState | null>(null);
  const [reason, setReason] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [ticket, setTicket] = useState<ProfessionalReviewTicket | null>(null);
  const [error, setError] = useState<AIErrorKind | null>(null);

  useEffect(() => {
    if (preselectId && listings.some((l) => l.id === preselectId)) setListingId(preselectId);
  }, [preselectId, listings]);

  // A lista chega depois de montar e o anúncio escolhido pode sair dela: seleciona o primeiro
  useEffect(() => {
    if (phase === "form" && listings[0] && !listings.some((l) => l.id === listingId)) setListingId(listings[0].id);
  }, [phase, listings, listingId]);

  // Ao trocar de anúncio, o estado pedido volta a ficar em aberto e o card escolhido fica à vista
  useEffect(() => {
    setWanted(null);
    document.getElementById(`rv-op-${listingId}`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [listingId]);

  const addFiles = async (files: File[]) => {
    setPhotoError("");
    try {
      const added = await Promise.all(files.slice(0, 4 - photos.length).map((f) => compressImage(f)));
      setPhotos((prev) => [...prev, ...added].slice(0, 4));
    } catch (e) {
      setPhotoError(e instanceof ImageError ? e.message : "Não deu para anexar essa imagem.");
    }
  };
  useImageDropPaste(addFiles, "Fotos para a revisão", phase === "form" && !!listing);

  const canSend = !!listing && !!wanted && reason.trim().length >= 8;

  const runAI = async (t: ProfessionalReviewTicket) => {
    setPhase("analisando");
    setError(null);
    const [r] = await Promise.all([resolveReviewWithAI(t), new Promise((ok) => setTimeout(ok, reduce ? 0 : 1600))]);
    if (r.ok) {
      setTicket(r.data);
      setPhase("resultado");
      onDone(r.data);
    } else {
      setError(r.error);
      setPhase("erro");
      onDone(t);
    }
  };

  const submit = async () => {
    if (!listing || !wanted) return;
    setSentListing(listing);
    const t = await createReviewTicket({
      listingId: listing.id,
      listingTitle: listing.title,
      userId: user.id,
      reason: reason.trim(),
      extraPhotos: photos,
      originalCondition: listing.condition,
      requestedCondition: wanted,
    });
    setTicket(t);
    runAI(t);
  };

  const reset = () => {
    setPhase("form");
    setWanted(null);
    setReason("");
    setPhotos([]);
    setTicket(null);
    setError(null);
  };

  const decision = useMemo(() => {
    if (!ticket?.decision) return null;
    return {
      aceita: { label: "Revisão aceita", cls: "bg-lime-400 text-lime-950" },
      ajustada: { label: "Estado ajustado", cls: "bg-sky-200 text-sky-950" },
      mantida: { label: "Laudo mantido", cls: "bg-slate-200 text-slate-900" },
    }[ticket.decision];
  }, [ticket]);

  if (listings.length === 0 && phase === "form") {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6">
        <p className="font-semibold text-slate-900 dark:text-slate-100">Você ainda não tem anúncios</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">A revisão é para quando o estado de um anúncio seu parece errado.</p>
        <Link href="/anunciar" className="inline-block mt-4">
          <Button>Anunciar um objeto</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
      <AnimatePresence mode="wait" initial={false}>
        {phase === "form" && (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">Pedir uma revisão</h2>

            {/* Anúncio */}
            <p className="mt-5 text-sm font-semibold text-slate-900 dark:text-slate-100">Qual anúncio?</p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1" role="radiogroup" aria-label="Anúncio">
              {listings.map((l) => {
                const on = l.id === listingId;
                return (
                  <button
                    key={l.id}
                    id={`rv-op-${l.id}`}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setListingId(l.id)}
                    className={cn(
                      "shrink-0 w-32 text-left rounded-lg p-1.5 border-2 transition-colors",
                      on ? "border-reusa-600 bg-reusa-50 dark:bg-reusa-950/60" : "border-transparent hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <img src={l.photos[0]} alt="" className="w-full aspect-[4/3] rounded-md object-cover bg-slate-200 dark:bg-slate-800" />
                    <span className="mt-1.5 block text-xs font-medium leading-tight text-slate-900 dark:text-slate-100 line-clamp-2">{l.title}</span>
                  </button>
                );
              })}
            </div>

            {listing && (
              <>
                {/* Estado */}
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <span className="text-slate-600 dark:text-slate-400">O laudo disse</span>
                  <ConditionTag condition={listing.condition} />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Qual você acha que é o estado certo?</p>
                <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Estado pedido">
                  {CONDITIONS.filter((c) => c !== listing.condition).map((c) => {
                    const on = wanted === c;
                    return (
                      <motion.button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setWanted(c)}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                          "rounded-md p-1 outline-offset-2 transition-[box-shadow,opacity]",
                          on ? "ring-2 ring-reusa-600 dark:ring-reusa-300" : "opacity-70 hover:opacity-100"
                        )}
                      >
                        <ConditionTag condition={c} tilt={on} />
                      </motion.button>
                    );
                  })}
                </div>

                {/* Motivo */}
                <label htmlFor="rv-reason" className="mt-5 block text-sm font-semibold text-slate-900 dark:text-slate-100">
                  O que a foto não mostrou?
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGESTOES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReason((r) => (r.includes(s) ? r : (r ? r.trimEnd() + " " : "") + s))}
                      className="rounded-full border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 hover:border-reusa-600"
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <textarea
                  id="rv-reason"
                  rows={3}
                  value={reason}
                  maxLength={600}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Conte com suas palavras. Quanto mais específico, melhor a revisão."
                  className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-reusa-700 focus-visible:ring-1 focus-visible:ring-reusa-700"
                />

                {/* Fotos */}
                <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Fotos que provam <span className="font-normal text-slate-500 dark:text-slate-400">(opcional, ajuda muito)</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {photos.map((src, i) => (
                    <span key={i} className="relative">
                      <img src={src} alt={`Foto extra ${i + 1}`} className="w-16 h-16 rounded-md object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                        aria-label={`Remover foto extra ${i + 1}`}
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 grid place-items-center rounded-full bg-slate-900 text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                  {photos.length < 4 && (
                    <label className="w-16 h-16 rounded-md border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-reusa-600 grid place-items-center cursor-pointer text-slate-500">
                      <ImagePlus className="w-5 h-5" />
                      <span className="sr-only">Adicionar foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                          addFiles(Array.from(e.target.files ?? []));
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400"><span className="sm:hidden">Tire uma foto ou escolha da galeria.</span><span className="hidden sm:inline">Arraste para a tela ou cole com Ctrl+V.</span></p>
                {photoError && <p role="alert" className="mt-1 text-sm text-rose-700 dark:text-rose-400">{photoError}</p>}

                <Button onClick={submit} disabled={!canSend} className="mt-6 w-full">
                  <Sparkles className="w-4 h-4" /> Pedir revisão à IA
                </Button>
                {!canSend && (
                  <p className="mt-2 text-xs text-center text-slate-500 dark:text-slate-400">
                    {!wanted ? "Escolha o estado que você acha certo." : "Escreva o motivo em uma frase."}
                  </p>
                )}
              </>
            )}
          </motion.div>
        )}

        {phase === "analisando" && listing && (
          <motion.div key="analisando" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-4 text-center" role="status">
            <div className="relative mx-auto w-full max-w-xs aspect-[4/3] rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800">
              <img src={listing.photos[0]} alt="" className="w-full h-full object-cover" />
              {!reduce && (
                <motion.span
                  aria-hidden
                  className="absolute inset-x-0 h-14 bg-gradient-to-b from-transparent via-lime-300/60 to-transparent"
                  animate={{ top: ["-20%", "100%"] }}
                  transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <span className="absolute bottom-2 right-2 flex -space-x-3">
                {photos.slice(0, 3).map((p, i) => (
                  <img key={i} src={p} alt="" className="w-10 h-10 rounded-md object-cover ring-2 ring-white" />
                ))}
              </span>
            </div>
            <p className="mt-4 font-semibold text-slate-900 dark:text-slate-100">A IA está olhando as fotos de novo</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Junto com a sua explicação. Leva poucos segundos.</p>
          </motion.div>
        )}

        {phase === "resultado" && ticket && listing && decision && (
          <motion.div key="resultado" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold", decision.cls)}>
              <Check className="w-4 h-4" strokeWidth={3} /> {decision.label}
            </span>
            <p className="mt-3 font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">{listing.title}</p>
            <div className="mt-4 flex items-center gap-3">
              <span className={cn(ticket.finalCondition !== ticket.originalCondition && "opacity-50 line-through decoration-2")}>
                <ConditionTag condition={ticket.originalCondition} />
              </span>
              <ArrowRight className="w-5 h-5 text-slate-400" />
              <motion.span
                initial={reduce ? false : { rotate: -25, scale: 0.5, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.2 }}
                className="inline-block origin-[12px_50%]"
              >
                <ConditionTag condition={ticket.finalCondition ?? ticket.originalCondition} size="lg" />
              </motion.span>
            </div>
            <div className="mt-5 rounded-lg bg-slate-100 dark:bg-slate-800/70 p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Sparkles className="w-4 h-4 text-reusa-700 dark:text-lime-300" /> O que a IA viu
              </p>
              <p className="mt-1 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{ticket.expertNotes}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`/explorar/${listing.id}`}>
                <Button variant="outline">Ver anúncio</Button>
              </Link>
              <Button variant="ghost" onClick={reset}>
                Pedir outra
              </Button>
            </div>
          </motion.div>
        )}

        {phase === "erro" && ticket && (
          <motion.div key="erro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="alert">
            <p className="font-semibold text-slate-900 dark:text-slate-100">O pedido foi salvo, mas a IA não respondeu agora</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{error ? AI_ERROR_TEXT[error] : ""}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => runAI(ticket)}>
                <RotateCcw className="w-4 h-4" /> Tentar de novo
              </Button>
              <Button variant="ghost" onClick={reset}>
                Voltar
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
