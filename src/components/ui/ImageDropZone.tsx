"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ImageDown } from "lucide-react";
import { imageFilesFrom } from "@/lib/images";

/*
 * Arrastar uma imagem para qualquer lugar da tela ou colar com Ctrl+V.
 * Vários lugares podem querer imagens ao mesmo tempo (a página e uma janela aberta
 * por cima dela); quem se registrou por último recebe, como numa pilha.
 */
type Target = { id: number; label: string; onFiles: (files: File[]) => void };
const stack: Target[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function useImageDropPaste(onFiles: (files: File[]) => void, label: string, enabled = true) {
  const ref = useRef(onFiles);
  ref.current = onFiles;

  useEffect(() => {
    if (!enabled) return;
    const target: Target = { id: nextId++, label, onFiles: (f) => ref.current(f) };
    stack.push(target);
    notify();
    return () => {
      const i = stack.findIndex((t) => t.id === target.id);
      if (i >= 0) stack.splice(i, 1);
      notify();
    };
  }, [enabled, label]);
}

const top = () => stack[stack.length - 1];

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");

/** Fica uma vez no layout: escuta a página inteira e mostra o aviso de "solte aqui". */
export function ImageDropLayer() {
  const [dragging, setDragging] = useState(false);
  const [label, setLabel] = useState("");
  const [mounted, setMounted] = useState(false);
  const depth = useRef(0);

  useEffect(() => {
    setMounted(true);
    const update = () => setLabel(top()?.label ?? "");
    listeners.add(update);
    update();

    const onEnter = (e: DragEvent) => {
      if (!hasFiles(e) || !top()) return;
      e.preventDefault();
      depth.current++;
      setDragging(true);
    };
    const onOver = (e: DragEvent) => {
      if (!hasFiles(e) || !top()) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    };
    const onLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth.current = 0;
      setDragging(false);
      const files = imageFilesFrom(e.dataTransfer?.files);
      if (files.length) top()?.onFiles(files);
    };
    const onPaste = (e: ClipboardEvent) => {
      const files = imageFilesFrom(e.clipboardData?.items);
      if (!files.length || !top()) return; // colar texto continua normal
      e.preventDefault();
      top()!.onFiles(files);
    };

    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    window.addEventListener("paste", onPaste);
    return () => {
      listeners.delete(update);
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
      window.removeEventListener("paste", onPaste);
    };
  }, []);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {dragging && label && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] p-4 pointer-events-none"
          aria-hidden
        >
          <div className="h-full rounded-2xl border-[3px] border-dashed border-lime-400 bg-reusa-950/80 grid place-items-center">
            <motion.div
              initial={{ y: 12, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 26 }}
              className="text-center text-white"
            >
              <ImageDown className="w-12 h-12 mx-auto text-lime-300" strokeWidth={1.5} />
              <p className="mt-3 text-2xl font-extrabold font-display">Solte para anexar</p>
              <p className="mt-1 text-sm text-slate-300">{label}</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
