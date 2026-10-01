"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { Check, Info, Loader2, Mail, Smartphone } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { BadgeEmblem } from "./BadgeEmblem";
import type { User } from "@/lib/db/types";
import { VERIFY_STEPS, VerifyStep, makeCode } from "@/lib/verification";
import { cn } from "@/lib/utils";

type Verification = NonNullable<User["verification"]>;

const btnPrimary =
  "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg font-semibold text-sm bg-reusa-700 text-white hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 dark:hover:bg-reusa-200 disabled:opacity-50 disabled:pointer-events-none transition-colors";

export function VerifyProfile({
  isOpen,
  onClose,
  user,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSave: (v: Verification) => Promise<void>;
}) {
  const v = user.verification ?? {};
  const firstPending = VERIFY_STEPS.find((s) => !v[s.key])?.id ?? null;
  const [step, setStep] = useState<VerifyStep | "done">(firstPending ?? "done");

  useEffect(() => {
    if (isOpen) setStep(firstPending ?? "done");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const complete = async (id: VerifyStep) => {
    const key = VERIFY_STEPS.find((s) => s.id === id)!.key;
    const next = { ...v, [key]: new Date().toISOString() };
    await onSave(next);
    const pending = VERIFY_STEPS.find((s) => !next[s.key]);
    setStep(pending ? pending.id : "done");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Verificar perfil" maxWidth="md">
      {/* Etapas */}
      <ol className="flex items-center gap-2 mt-1" aria-label="Etapas da verificação">
        {VERIFY_STEPS.map((s, i) => {
          const ok = !!v[s.key];
          const current = step === s.id;
          return (
            <li key={s.id} className="flex items-center gap-2 flex-1 last:flex-none">
              <span className="flex items-center gap-2">
                <motion.span
                  layout
                  className={cn(
                    "grid place-items-center w-7 h-7 rounded-full text-xs font-bold shrink-0",
                    ok
                      ? "bg-reusa-700 text-white dark:bg-reusa-300 dark:text-reusa-950"
                      : current
                      ? "ring-2 ring-reusa-700 dark:ring-reusa-300 text-reusa-800 dark:text-reusa-200"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                  )}
                >
                  {ok ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}>
                      <Check className="w-4 h-4" strokeWidth={3} />
                    </motion.span>
                  ) : (
                    i + 1
                  )}
                </motion.span>
                <span className={cn("text-sm", current ? "font-semibold text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400")}>
                  {s.label}
                </span>
              </span>
              {i < VERIFY_STEPS.length - 1 && (
                <span className="flex-1 h-px bg-slate-300 dark:bg-slate-700" aria-hidden />
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 min-h-[16rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === "phone" && (
              <CodeStep
                icon={<Smartphone className="w-5 h-5" />}
                title="Confirme seu telefone"
                target={user.phone}
                channel="SMS"
                onVerified={() => complete("phone")}
              />
            )}
            {step === "email" && (
              <CodeStep
                icon={<Mail className="w-5 h-5" />}
                title="Confirme seu e-mail"
                target={user.email}
                channel="e-mail"
                onVerified={() => complete("email")}
              />
            )}
            {step === "done" && <DoneStep onClose={onClose} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </Modal>
  );
}

function CodeStep({
  icon,
  title,
  target,
  channel,
  onVerified,
}: {
  icon: React.ReactNode;
  title: string;
  target: string;
  channel: string;
  onVerified: () => void;
}) {
  const [code, setCode] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const [checking, setChecking] = useState(false);
  const shake = useAnimationControls();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = () => {
    setCode(makeCode());
    setTyped("");
    setError("");
    setWait(30);
  };

  const check = (value: string) => {
    if (value.length < 6 || !code) return;
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (value === code) {
        onVerified();
      } else {
        setError("Código incorreto. Confira os números e tente de novo.");
        setTyped("");
        if (!reduceMotion) shake.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.4 } });
      }
    }, 450);
  };

  return (
    <div>
      <p className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
        <span className="text-reusa-700 dark:text-reusa-300">{icon}</span> {title}
      </p>
      {!code ? (
        <>
          <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
            Vamos mandar um código de 6 números por {channel} para{" "}
            <strong className="text-slate-900 dark:text-slate-100">{target}</strong>.
          </p>
          <button type="button" onClick={send} className={cn(btnPrimary, "mt-6 w-full")}>
            Enviar código
          </button>
        </>
      ) : (
        <>
          <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
            Digite o código enviado para <strong className="text-slate-900 dark:text-slate-100">{target}</strong>.
          </p>
          <p className="mt-3 flex items-start gap-2 rounded-lg bg-kraft-100 dark:bg-kraft-900/40 text-kraft-900 dark:text-kraft-100 px-3 py-2.5 text-sm">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              Modo demonstração: este protótipo não envia {channel} de verdade. O código é{" "}
              <strong className="tabular tracking-wider">{code}</strong>.
            </span>
          </p>
          <motion.div animate={shake} className="mt-5">
            <OtpInput
              value={typed}
              disabled={checking}
              invalid={!!error}
              onChange={(val) => {
                setTyped(val);
                setError("");
                check(val);
              }}
            />
          </motion.div>
          <div className="mt-3 min-h-[1.25rem] text-sm">
            {checking ? (
              <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin" /> Conferindo
              </span>
            ) : error ? (
              <span role="alert" className="text-rose-700 dark:text-rose-400">
                {error}
              </span>
            ) : null}
          </div>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            Não chegou?{" "}
            {wait > 0 ? (
              <span className="tabular">Reenviar em {wait}s</span>
            ) : (
              <button type="button" onClick={send} className="font-semibold text-reusa-700 dark:text-reusa-300 underline underline-offset-4">
                Enviar outro código
              </button>
            )}
          </p>
        </>
      )}
    </div>
  );
}

/** Seis caixas que avançam sozinhas e aceitam colar o código inteiro. */
function OtpInput({
  value,
  onChange,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[Math.min(value.length, 5)]?.focus();
  }, [value.length]);

  const setAt = (i: number, digit: string) => {
    const chars = value.split("");
    chars[i] = digit;
    onChange(chars.join("").slice(0, 6));
  };

  return (
    <div className="flex gap-2 justify-between" role="group" aria-label="Código de 6 números">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Número ${i + 1}`}
          maxLength={1}
          disabled={disabled}
          value={value[i] ?? ""}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            if (d) setAt(i, d);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              onChange(value.slice(0, value[i] ? i : Math.max(0, i - 1)));
            }
          }}
          onPaste={(e) => {
            const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (digits) {
              e.preventDefault();
              onChange(digits);
            }
          }}
          className={cn(
            "w-full max-w-12 h-14 rounded-lg border text-center text-2xl font-bold tabular bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-colors",
            invalid
              ? "border-rose-600 focus:ring-rose-600"
              : value[i]
              ? "border-reusa-600 focus:ring-reusa-600"
              : "border-slate-300 dark:border-slate-700 focus:ring-reusa-600"
          )}
        />
      ))}
    </div>
  );
}

function DoneStep({ onClose }: { onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="py-4 text-center">
      <motion.span
        className="inline-block"
        initial={{ scale: reduceMotion ? 1 : 0.3, rotate: reduceMotion ? 0 : -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
      >
        <BadgeEmblem icon="badge-check" rarity="comum" unlocked size={112} />
      </motion.span>
      <p className="mt-5 text-3xl font-extrabold font-display text-slate-950 dark:text-white">Perfil verificado</p>
      <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
        Agora aparece o selo de verificado na sua foto, e quem negocia com você sabe que o perfil é real.
      </p>
      <button type="button" onClick={onClose} className={cn(btnPrimary, "mt-6")}>
        Fechar
      </button>
    </div>
  );
}
