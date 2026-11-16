"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, ImageUp, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageError, squareImage } from "@/lib/images";
import { useImageDropPaste } from "@/components/ui/ImageDropZone";

/** Avatar com as iniciais, para quem remove a foto. */
export function initialsAvatar(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' fill='#18783c'/><text x='60' y='60' dy='.36em' text-anchor='middle' font-family='Archivo,Arial,sans-serif' font-size='48' font-weight='700' fill='#c1dc7e'>${initials || "?"}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function AvatarUploader({
  value,
  name,
  onChange,
}: {
  value: string;
  name: string;
  onChange: (dataUrl: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useImageDropPaste((files) => handleFile(files[0]), "Foto de perfil");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      onChange(await squareImage(file));
    } catch (e) {
      setError(e instanceof ImageError ? e.message : "Não deu para abrir essa imagem. Tente outra.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        aria-label="Trocar foto de perfil"
        className={cn(
          "group relative w-32 h-32 rounded-full shrink-0 outline-offset-4 transition-shadow",
          dragging && "ring-4 ring-lime-400 ring-offset-4 ring-offset-background"
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={value}
            src={value}
            alt=""
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full rounded-full object-cover bg-slate-200 dark:bg-slate-800"
          />
        </AnimatePresence>
        <span
          className={cn(
            "absolute inset-0 rounded-full grid place-items-center bg-slate-950/55 text-white transition-opacity",
            dragging || busy ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          )}
        >
          {busy ? <Loader2 className="w-7 h-7 animate-spin" /> : <Camera className="w-7 h-7" />}
        </span>
      </button>

      <div className="text-center sm:text-left">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Foto de perfil</p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400 max-w-xs">
          <span className="sm:hidden">Tire uma foto ou escolha da galeria.</span>
          <span className="hidden sm:inline">Arraste uma imagem para a tela, cole com Ctrl+V ou escolha do seu aparelho.</span> Um rosto bem iluminado passa mais confiança.
        </p>
        <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-semibold bg-reusa-700 text-white hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 dark:hover:bg-reusa-200 transition-colors"
          >
            <ImageUp className="w-4 h-4" /> Enviar foto
          </button>
          <button
            type="button"
            onClick={() => onChange(initialsAvatar(name))}
            className="inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Remover
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">JPG, PNG ou WEBP, até 15 MB.</p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
