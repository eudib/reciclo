"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Package,
  Plus,
  MessageSquare,
  User as UserIcon,
  ShieldCheck,
  Moon,
  Sun,
  LogOut,
  ArrowLeftRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth/auth-store";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Logo } from "@/components/ui/Logo";
import { CountUp } from "@/components/ui/CountUp";
import { useSidebarData } from "./useSidebarData";
import { SwitchAccountModal } from "./AccountMenu";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);
  const [showAllTodos, setShowAllTodos] = useState(false);
  const TODO_LIMIT = 4;
  const sidebar = useSidebarData(user, pathname);

  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  const navItems: {
    name: string;
    href: string;
    icon: typeof Compass;
    match: (p: string) => boolean;
    count?: number;
    countLabel?: string;
  }[] = [
    {
      name: "Explorar",
      href: "/explorar",
      icon: Compass,
      match: (p: string) => p.startsWith("/explorar"),
    },
    {
      name: "Meus anúncios",
      href: "/meus-anuncios",
      icon: Package,
      match: (p: string) => p.startsWith("/meus-anuncios"),
      count: sidebar.pendingProposals,
      countLabel: plural(sidebar.pendingProposals, "pedido esperando resposta", "pedidos esperando resposta"),
    },
    {
      name: "Conversas",
      href: "/conversas",
      icon: MessageSquare,
      match: (p: string) => p.startsWith("/conversas"),
      count: sidebar.unreadMessages,
      countLabel: plural(sidebar.unreadMessages, "mensagem não lida", "mensagens não lidas"),
    },
    {
      name: "Revisões",
      href: "/revisoes",
      icon: ShieldCheck,
      match: (p: string) => p.startsWith("/revisoes"),
      count: sidebar.reviewsInProgress,
      countLabel: plural(sidebar.reviewsInProgress, "revisão em análise", "revisões em análise"),
    },
    {
      name: "Perfil",
      href: "/perfil",
      icon: UserIcon,
      match: (p: string) => p.startsWith("/perfil"),
    },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <>
      <aside className="hidden md:flex flex-col fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        <div className="flex justify-center px-5 pt-7 pb-7">
          <Logo size="lg" variant="mark-and-text" href="/explorar" />
        </div>

        <div className="px-4">
          <Link
            href="/anunciar"
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl text-sm font-semibold transition-colors bg-reusa-700 hover:bg-reusa-800 text-white dark:bg-lime-400 dark:hover:bg-lime-300 dark:text-lime-950"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>Anunciar um objeto</span>
          </Link>
        </div>

        <nav className="flex-1 min-h-0 px-3 pt-6 pb-4 overflow-y-auto" aria-label="Navegação principal">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = item.match(pathname);
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 min-h-10 px-3 rounded-md text-[15px] transition-colors focus-visible:outline-offset-[-2px]",
                      isActive
                        ? "text-slate-950 font-semibold dark:text-white"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                    )}
                  >
                    <Icon
                      aria-hidden
                      strokeWidth={isActive ? 2.25 : 1.75}
                      className={cn(
                        "w-[18px] h-[18px] shrink-0 transition-colors",
                        isActive
                          ? "text-reusa-700 dark:text-lime-400"
                          : "text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300"
                      )}
                    />
                    <span className="flex-1">{item.name}</span>
                    {!!item.count && (
                      <span className="text-[13px] font-semibold tabular text-reusa-700 dark:text-lime-400">
                        <span aria-hidden>{item.count}</span>
                        <span className="sr-only">{item.countLabel}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <section aria-labelledby="pra-resolver" className="mt-7 px-1">
            <h2
              id="pra-resolver"
              className="px-3 text-sm font-semibold text-slate-900 dark:text-slate-100 [font-stretch:100%]"
            >
              Pra resolver
            </h2>
            {sidebar.todos.length === 0 ? (
              <p className="mt-2 px-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Nada esperando por você.{" "}
                <Link
                  href="/explorar"
                  className="text-reusa-700 dark:text-lime-400 underline underline-offset-4"
                >
                  Ver o que tem perto
                </Link>
              </p>
            ) : (
              <ul className="mt-2 space-y-0.5">
                {sidebar.todos.slice(0, showAllTodos ? undefined : TODO_LIMIT).map((todo) => (
                  <li key={todo.id}>
                    <Link
                      href={todo.href}
                      className="flex items-center gap-3 min-h-12 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      {todo.photo ? (
                        <img
                          src={todo.photo}
                          alt=""
                          className="w-9 h-9 rounded-md object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="w-9 h-9 rounded-md shrink-0 flex items-center justify-center bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {todo.title}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                          {todo.detail}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
                {sidebar.todos.length > TODO_LIMIT && (
                  <li>
                    <button
                      type="button"
                      onClick={() => setShowAllTodos((v) => !v)}
                      aria-expanded={showAllTodos}
                      className="block px-3 py-2 text-sm text-reusa-700 dark:text-lime-400 underline underline-offset-4"
                    >
                      {showAllTodos ? "Ver menos" : `Ver mais ${sidebar.todos.length - TODO_LIMIT}`}
                    </button>
                  </li>
                )}
              </ul>
            )}
          </section>

          {/* Pendências vêm primeiro; sugestões só entram quando sobra espaço */}
          {sidebar.nearby.length > 0 && sidebar.todos.length <= 1 && (
            <section aria-labelledby="novos-perto" className="mt-6 px-1">
              <h2
                id="novos-perto"
                className="px-3 text-sm font-semibold text-slate-900 dark:text-slate-100 [font-stretch:100%]"
              >
                Novos perto de você
              </h2>
              <ul className="mt-2 space-y-0.5">
                {sidebar.nearby.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/explorar/${item.id}`}
                      className="flex items-center gap-3 min-h-12 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <img
                        src={item.photo}
                        alt=""
                        className="w-9 h-9 rounded-md object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                          {item.where}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </nav>

        {user && sidebar.wasteAvoidedKg > 0 && (
          <Link
            href="/perfil"
            aria-label={`Seu impacto: cerca de ${sidebar.wasteAvoidedKg} quilos fora do lixo com ${sidebar.donatedCount} doações`}
            className="group mx-4 mb-4 block rounded-md [filter:drop-shadow(0_1px_1px_rgba(61,44,28,0.35))]"
          >
            <span
              className="flex items-center gap-3 pl-7 pr-4 py-2.5 bg-kraft-300 text-kraft-900 -rotate-2 origin-[12px_50%] group-hover:animate-tag-swing"
              style={{
                clipPath: "polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%)",
                WebkitMaskImage: "radial-gradient(circle at 12px 50%, transparent 3.5px, #000 4px)",
                maskImage: "radial-gradient(circle at 12px 50%, transparent 3.5px, #000 4px)",
              }}
            >
              <span className="text-2xl font-extrabold font-display leading-none tabular whitespace-nowrap">
                <CountUp value={sidebar.wasteAvoidedKg} /> kg
              </span>
              <span className="text-xs leading-tight">
                fora do lixo com {sidebar.donatedCount} {sidebar.donatedCount === 1 ? "doação" : "doações"}
              </span>
            </span>
          </Link>
        )}

        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          {user && (
            <div className="flex items-center gap-1 rounded-lg">
              <Link
                href="/perfil"
                className="flex flex-1 min-w-0 items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              >
                <img src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {user.name}
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                    {user.neighborhood}, nota {user.rating}
                  </span>
                </span>
              </Link>
              <button
                onClick={() => setIsSwitchModalOpen(true)}
                aria-label="Trocar conta de teste"
                title="Trocar conta de teste"
                className="shrink-0 w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="mt-1 flex items-center justify-between gap-1">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 h-10 px-2 rounded-lg whitespace-nowrap text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === "dark" ? "Tema claro" : "Tema escuro"}</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 h-10 px-2 rounded-lg whitespace-nowrap text-sm text-slate-600 dark:text-slate-300 hover:text-rose-700 hover:bg-rose-50 dark:hover:text-rose-300 dark:hover:bg-rose-950/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      <SwitchAccountModal isOpen={isSwitchModalOpen} onClose={() => setIsSwitchModalOpen(false)} />
    </>
  );
}
