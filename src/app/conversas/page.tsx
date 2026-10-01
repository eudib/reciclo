"use client";

import React from "react";
import { MessagesSquare } from "lucide-react";
import { ConversationList } from "@/components/chat/ConversationList";

export default function ConversasPage() {
  return (
    <>
      {/* Telas menores: a página é a própria lista */}
      <div className="xl:hidden">
        <header className="pb-6 border-b border-slate-300 dark:border-slate-700">
          <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">Conversas</h1>
          <p className="mt-3 text-[15px] text-slate-600 dark:text-slate-400">
            Combine dia, horário e frete com quem doa ou com quem quer o seu objeto.
          </p>
        </header>
        <ConversationList />
      </div>

      {/* Telas largas: a lista já está na coluna ao lado */}
      <div className="hidden xl:flex h-[calc(100dvh-6rem)] flex-col items-center justify-center text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
        <MessagesSquare className="w-10 h-10 text-slate-400" strokeWidth={1.5} />
        <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">Escolha uma conversa</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-xs">
          Combine dia, horário e frete com quem doa ou com quem quer o seu objeto.
        </p>
      </div>
    </>
  );
}
