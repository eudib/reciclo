"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { ConditionTag } from "@/components/ui/ConditionTag";

const SOFA = "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop&q=70";
const DETALHE = "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=300&auto=format&fit=crop&q=70";

/**
 * "Como funciona" encenado com as peças reais do app: a etiqueta do laudo,
 * a explicação de quem anunciou com uma foto extra e a decisão da IA.
 */
export function ReviewDemo() {
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);

  const beat = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5, delay: reduce ? 0 : 0.25 + i * 0.9, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section aria-labelledby="como-funciona" className="relative rounded-2xl bg-reusa-950 text-white px-5 py-6 sm:px-8 sm:py-8 overflow-hidden">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="como-funciona" className="text-2xl sm:text-3xl font-extrabold font-display">
          Como funciona
        </h2>
        {!reduce && (
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" /> Ver de novo
          </button>
        )}
      </div>

      <div key={run} className="mt-6 grid sm:grid-cols-3 items-start gap-6 sm:gap-5">
        {/* 1. O laudo */}
        <motion.div {...beat(0)}>
          <p className="text-sm text-slate-300">1. O laudo pelas fotos disse</p>
          <div className="mt-3 relative w-full max-w-[240px] aspect-[4/3] rounded-lg overflow-hidden bg-reusa-900">
            <img src={SOFA} alt="" className="w-full h-full object-cover" />
            {!reduce && (
              <motion.span
                aria-hidden
                className="absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-lime-300/50 to-transparent"
                initial={{ top: "-25%" }}
                animate={{ top: "100%" }}
                transition={{ duration: 1.6, delay: 0.3, ease: "easeInOut" }}
              />
            )}
            <ConditionTag condition="Usado com marcas" className="absolute -bottom-0.5 left-2" />
          </div>
        </motion.div>


        {/* 2. A explicação */}
        <motion.div {...beat(1)}>
          <p className="text-sm text-slate-300">2. Você explica o que a foto enganou</p>
          <div className="mt-3 flex items-end gap-3">
            <p className="relative flex-1 min-w-0 max-w-[240px] rounded-xl rounded-bl-sm bg-white text-slate-900 px-3.5 py-2.5 text-sm leading-snug">
              A mancha no braço é sombra da janela. O tecido está perfeito.
            </p>
            <motion.img
              src={DETALHE}
              alt=""
              className="w-16 h-16 rounded-md object-cover ring-2 ring-white rotate-3"
              initial={reduce ? false : { scale: 0.4, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 380, damping: 18, delay: reduce ? 0 : 1.6 }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">Fotos extras: <span className="sm:hidden">tire ou escolha da galeria.</span><span className="hidden sm:inline">arraste, cole com Ctrl+V ou escolha.</span></p>
        </motion.div>


        {/* 3. A decisão */}
        <motion.div {...beat(2)}>
          <p className="text-sm text-slate-300">3. A IA olha tudo de novo e decide</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <motion.span
              initial={reduce ? false : { rotate: -25, scale: 0.5, opacity: 0 }}
              whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 300, damping: 14, delay: reduce ? 0 : 2.3 }}
              className="inline-block origin-[12px_50%]"
            >
              <ConditionTag condition="Seminovo" size="lg" />
            </motion.span>
            <span className="inline-flex items-center gap-1 rounded-full bg-lime-400 text-lime-950 px-2.5 py-1 text-xs font-bold">
              <Check className="w-3.5 h-3.5" strokeWidth={3} /> Aceita
            </span>
          </div>
          <p className="mt-3 flex gap-1.5 text-sm text-slate-300 max-w-[260px]">
            <Sparkles className="w-4 h-4 mt-0.5 shrink-0 text-lime-300" />
            “Na foto extra dá para ver que é sombra. O tecido não tem desgaste.”
          </p>
        </motion.div>
      </div>

      <p className="mt-6 pt-5 border-t border-white/10 text-sm text-slate-300 max-w-2xl">
        A resposta sai em segundos. Se a IA concordar, o estado do anúncio muda na hora. Se não, ela explica o que viu nas
        fotos. A revisão é de graça e você pode pedir quantas vezes quiser.
      </p>
    </section>
  );
}
