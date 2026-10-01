"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { motion, AnimatePresence } from "motion/react";

const STEPS = [
  {
    title: "Anuncie o que está parado aí",
    description:
      "Móveis, eletrodomésticos, ferramentas, roupas, sobras de obra. Tire umas fotos e escolha se vai para alguém do bairro ou para uma instituição.",
    visual: null,
  },
  {
    title: "O estado vai escrito na etiqueta",
    description:
      "Pelas fotos, o Google Gemini estima conservação, materiais e peso. Quem se interessa vê o laudo antes de combinar, e ninguém perde a viagem.",
    visual: "tag",
  },
  {
    title: "Busque ou receba em casa",
    description:
      "Combine a retirada pelo chat ou peça frete: moto para coisas pequenas, utilitário para as médias e caminhão com ajudante para as grandes.",
    visual: null,
  },
] as const;

export function OnboardingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem("reusa_onboarding_seen_v1");
    if (!seen) {
      setIsOpen(true);
    }
  }, []);

  const handleFinish = () => {
    localStorage.setItem("reusa_onboarding_seen_v1", "true");
    setIsOpen(false);
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-950/70"
            onClick={handleFinish}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboarding-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-slate-900 shadow-soft-xl p-6 sm:p-8 z-10"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400 tabular">
                {step + 1} de {STEPS.length}
              </span>
              <button
                onClick={handleFinish}
                className="text-slate-600 dark:text-slate-400 underline underline-offset-4 hover:text-slate-950 dark:hover:text-white"
              >
                Pular
              </button>
            </div>

            <div className="min-h-[240px] pt-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {current.visual === "tag" && (
                    <div className="mb-6">
                      <ConditionTag condition="Seminovo" size="lg" />
                    </div>
                  )}
                  <h2
                    id="onboarding-title"
                    className="text-4xl font-extrabold leading-[0.95] text-slate-950 dark:text-white"
                  >
                    {current.title}
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {current.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between gap-3 pt-6">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => setStep(step - 1)}>
                  Voltar
                </Button>
              ) : (
                <span />
              )}
              {isLast ? (
                <Button onClick={handleFinish} className="px-6">
                  Ver anúncios
                </Button>
              ) : (
                <Button onClick={() => setStep(step + 1)} className="px-6">
                  Continuar
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
