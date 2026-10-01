"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Package, Plus, MessageSquare, User } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth/auth-store";
import { useSidebarData } from "./useSidebarData";
import { mobileRoute } from "./routes";

/*
 * Barra de abas do celular: uma cápsula de vidro que flutua acima do indicador
 * de início do iPhone. Some nas telas de detalhe, que têm o próprio botão de voltar.
 */
export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const counts = useSidebarData(user, pathname);

  if (mobileRoute(pathname).back) return null;

  const navItems = [
    {
      name: "Explorar",
      href: "/explorar",
      icon: Compass,
      match: (p: string) => p.startsWith("/explorar"),
    },
    {
      name: "Anúncios",
      href: "/meus-anuncios",
      icon: Package,
      match: (p: string) => p.startsWith("/meus-anuncios"),
      count: counts.pendingProposals,
      countLabel: "pedidos esperando resposta",
    },
    {
      name: "Conversas",
      href: "/conversas",
      icon: MessageSquare,
      match: (p: string) => p.startsWith("/conversas"),
      count: counts.unreadMessages,
      countLabel: "mensagens não lidas",
    },
    {
      name: "Perfil",
      href: "/perfil",
      icon: User,
      match: (p: string) => p.startsWith("/perfil"),
    },
  ];

  const isAnunciar = pathname.startsWith("/anunciar");

  const tab = (item: (typeof navItems)[number]) => {
    const isActive = item.match(pathname);
    const Icon = item.icon;
    return (
      <Link
        key={item.name}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "press relative flex-1 flex flex-col items-center justify-center gap-0.5 h-full rounded-full transition-colors",
          isActive ? "text-reusa-700 dark:text-lime-400" : "text-slate-600 dark:text-slate-300"
        )}
      >
        {isActive && (
          <motion.span
            layoutId="aba-ativa"
            aria-hidden
            transition={{ type: "spring", stiffness: 520, damping: 38 }}
            className="absolute inset-1 rounded-full bg-slate-900/[0.06] dark:bg-white/[0.09]"
          />
        )}
        <span className="relative">
          <Icon className="w-6 h-6" strokeWidth={isActive ? 2.2 : 1.75} aria-hidden />
          {!!item.count && (
            <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center bg-reusa-700 dark:bg-lime-400 text-white dark:text-lime-950 text-[11px] font-semibold tabular ring-2 ring-[var(--glass)]">
              <span aria-hidden>{item.count}</span>
              <span className="sr-only">
                , {item.count} {item.countLabel}
              </span>
            </span>
          )}
        </span>
        <span className={cn("relative text-[10px] leading-none tracking-[0.01em]", isActive ? "font-semibold" : "font-medium")}>
          {item.name}
        </span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="flex items-center gap-2 max-w-md mx-auto pointer-events-auto">
        <div className="glass-bar glass-edge flex-1 flex items-stretch h-[62px] p-1 rounded-full shadow-[0_8px_30px_-6px_rgba(16,24,22,0.28)]">
          {navItems.map(tab)}
        </div>

        {/* Anunciar fica à parte, como a ação principal do app (some quando já se está nela) */}
        {!isAnunciar && (
        <Link
          href="/anunciar"
          aria-label="Anunciar um objeto"
          className={cn(
            "press shrink-0 w-[62px] h-[62px] rounded-full grid place-items-center shadow-[0_8px_24px_-6px_rgba(24,120,60,0.55)] transition-colors",
            "bg-reusa-700 text-white dark:bg-lime-400 dark:text-lime-950"
          )}
        >
          <Plus className="w-7 h-7" strokeWidth={2.5} />
        </Link>
        )}
      </div>
    </nav>
  );
}
