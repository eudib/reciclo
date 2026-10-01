"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
}

/** Celular em pé: o modal vira um painel que sobe de baixo (sheet do iOS). */
export function useIsPhone() {
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isPhone;
}

/** Alça do painel: arrastar para baixo fecha. */
export function SheetGrabber({ onPointerDown }: { onPointerDown?: (e: React.PointerEvent) => void }) {
  return (
    <div
      onPointerDown={onPointerDown}
      className="sm:hidden flex justify-center pt-2 pb-1 touch-none cursor-grab"
      aria-hidden
    >
      <span className="w-9 h-[5px] rounded-full bg-slate-300 dark:bg-slate-600" />
    </div>
  );
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
}: ModalProps) {
  const isPhone = useIsPhone();
  const dragControls = useDragControls();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const widthClasses = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
    "2xl": "sm:max-w-2xl",
  }[maxWidth];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-0 bg-slate-950/45 sm:bg-slate-950/70"
            onClick={onClose}
          />

          {/* Modal Dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={isPhone ? { y: "100%" } : { opacity: 0, y: 12 }}
            animate={isPhone ? { y: 0 } : { opacity: 1, y: 0 }}
            exit={isPhone ? { y: "100%" } : { opacity: 0, y: 8 }}
            transition={isPhone ? { type: "spring", stiffness: 420, damping: 40 } : { duration: 0.2, ease: [0.2, 0, 0, 1] }}
            drag={isPhone ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) onClose();
            }}
            className={cn(
              "relative w-full z-10 overflow-hidden flex flex-col",
              "bg-[var(--sheet)] rounded-t-[28px] max-h-[92dvh] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-10px_40px_-12px_rgba(0,0,0,0.3)]",
              "sm:bg-white sm:dark:bg-slate-900 sm:rounded-2xl sm:max-h-[90vh] sm:p-6 sm:shadow-soft-xl sm:border sm:border-slate-200 sm:dark:border-slate-800",
              widthClasses
            )}
          >
            <SheetGrabber onPointerDown={(e) => dragControls.start(e)} />

            <button
              onClick={onClose}
              className="press absolute right-3 top-4 sm:right-4 sm:top-4 w-9 h-9 sm:w-auto sm:h-auto sm:p-2 grid place-items-center rounded-full sm:rounded-lg bg-[var(--fill)] sm:bg-transparent text-slate-600 dark:text-slate-300 sm:text-slate-500 sm:dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 sm:hover:bg-slate-100 sm:dark:hover:bg-slate-800 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={2.25} />
            </button>

            {(title || description) && (
              <div
                className="mb-4 pr-10 pt-2 sm:pt-0 touch-none sm:touch-auto"
                onPointerDown={(e) => isPhone && dragControls.start(e)}
              >
                {title && (
                  <h2 className="text-[26px] sm:text-2xl font-extrabold leading-tight text-slate-900 dark:text-slate-100">
                    {title}
                  </h2>
                )}
                {description && (
                  <p className="text-[15px] sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-prose">
                    {description}
                  </p>
                )}
              </div>
            )}

            <div className="overflow-y-auto overscroll-contain -mx-5 px-5 sm:mx-0 sm:px-0 sm:pr-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
