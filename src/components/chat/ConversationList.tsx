"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getConversations } from "@/lib/db/storage";
import { Conversation } from "@/lib/db/types";
import { cn, formatDateTime } from "@/lib/utils";

/** Lista de conversas. "compact" é a coluna fixa ao lado do chat nas telas largas. */
export function ConversationList({ activeId, compact = false }: { activeId?: string; compact?: boolean }) {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[] | null>(null);

  useEffect(() => {
    if (user) getConversations(user.id).then(setConversations);
  }, [user, activeId]);

  if (!conversations) {
    return (
      <ul className="animate-pulse space-y-4 pt-4" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex gap-3">
            <div className="w-12 h-12 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="py-12 max-w-md">
        <p className="text-[15px] text-slate-700 dark:text-slate-300">
          Nenhuma conversa ainda. Elas começam quando você manda mensagem num anúncio ou quando alguém se
          interessa por um objeto seu.
        </p>
        <Link
          href="/explorar"
          className="mt-5 inline-flex items-center h-10 px-4 rounded-xl bg-reusa-700 hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 text-white text-sm font-semibold"
        >
          Ver anúncios
        </Link>
      </div>
    );
  }

  return (
    <ul className={cn(!compact && "divide-y divide-slate-200 dark:divide-slate-800", compact && "space-y-1")}>
      {conversations.map((conv) => {
        const active = conv.id === activeId;
        return (
          <li key={conv.id}>
            <Link
              href={`/conversas/${conv.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-4 rounded-lg transition-colors",
                compact ? "p-2.5" : "py-4 -mx-3 px-3",
                active
                  ? "bg-reusa-50 dark:bg-reusa-950/70"
                  : "hover:bg-white dark:hover:bg-slate-900"
              )}
            >
              <div className="relative shrink-0">
                <img
                  src={conv.listingPhoto}
                  alt=""
                  className={cn("rounded-md object-cover bg-slate-200 dark:bg-slate-800", compact ? "w-12 h-12" : "w-14 h-14")}
                />
                <img
                  src={conv.otherUserAvatar}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover ring-2 ring-background absolute -bottom-1.5 -right-1.5"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {conv.otherUserName}
                  </p>
                  <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0 tabular">
                    {formatDateTime(conv.lastMessageAt)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 truncate">{conv.listingTitle}</p>
                <p className="text-sm text-slate-800 dark:text-slate-200 truncate mt-0.5">{conv.lastMessage}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
