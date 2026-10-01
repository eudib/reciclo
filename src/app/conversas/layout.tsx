"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ConversationList } from "@/components/chat/ConversationList";

// Em telas largas a lista fica fixa ao lado do chat, como em qualquer app de mensagens.
export default function ConversasLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeId = pathname.startsWith("/conversas/") ? pathname.split("/")[2] : undefined;

  return (
    <div className="xl:grid xl:grid-cols-[340px_minmax(0,1fr)] 2xl:grid-cols-[400px_minmax(0,1fr)] xl:gap-8 items-start">
      <aside className="hidden xl:block sticky top-8 h-[calc(100dvh-6rem)] overflow-y-auto pr-1">
        <h1 className="text-4xl font-extrabold leading-none text-slate-950 dark:text-white">Conversas</h1>
        <div className="mt-5">
          <ConversationList activeId={activeId} compact />
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
