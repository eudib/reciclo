"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeftRight, ChevronRight, LogOut, Moon, ShieldCheck, Sun, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth/auth-store";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Modal } from "@/components/ui/Modal";
import { SEED_USERS } from "@/lib/db/seed";
import { useSidebarData } from "./useSidebarData";

/** Troca rápida entre as contas de teste (menu lateral e perfil no celular). */
export function SwitchAccountModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const { user, switchUser } = useAuthStore();

  const handleSwitch = async (userId: string) => {
    await switchUser(userId);
    onClose();
    router.refresh();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Trocar conta de teste"
      description="Entre como outra pessoa para ver o app pelos olhos dela: outros anúncios, outras conversas."
      maxWidth="md"
    >
      <div className="space-y-2 mt-2">
        {SEED_USERS.map((u) => {
          const isCurrent = user?.id === u.id;
          return (
            <button
              key={u.id}
              onClick={() => handleSwitch(u.id)}
              className={cn(
                "press flex items-center justify-between w-full p-3 rounded-xl text-left border transition-colors",
                isCurrent
                  ? "bg-reusa-50 dark:bg-reusa-950 border-reusa-700 dark:border-reusa-300 text-reusa-900 dark:text-reusa-100"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600"
              )}
            >
              <div className="flex items-center gap-3">
                <img src={u.avatar} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-semibold">{u.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {u.neighborhood}, {u.donationsCompleted} doações
                  </p>
                </div>
              </div>
              {isCurrent && (
                <span className="text-xs font-semibold text-reusa-700 dark:text-reusa-300">Conta atual</span>
              )}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

/*
 * No celular não há menu lateral: o que ficava nele (revisões, entregas, tema,
 * trocar conta, sair) vira uma lista agrupada no fim do perfil, como os Ajustes do iPhone.
 */
export function MobileAccountList() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const counts = useSidebarData(user, pathname);
  const [isSwitchOpen, setIsSwitchOpen] = useState(false);

  const row =
    "press flex items-center gap-3 w-full min-h-[50px] pl-4 pr-3 text-left text-[17px] text-slate-900 dark:text-slate-100";
  const icon = (bg: string, Icon: typeof Truck) => (
    <span className={cn("w-[30px] h-[30px] rounded-[8px] grid place-items-center text-white shrink-0", bg)} aria-hidden>
      <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
    </span>
  );
  const divider = "ml-[58px] h-px bg-[var(--hairline)]";

  return (
    <div className="md:hidden mt-12 space-y-6">
      <ul className="rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
        <li>
          <Link href="/revisoes" className={row}>
            {icon("bg-sky-600", ShieldCheck)}
            <span className="flex-1">Revisões</span>
            {!!counts.reviewsInProgress && (
              <span className="text-[17px] text-slate-500 dark:text-slate-400 tabular">{counts.reviewsInProgress}</span>
            )}
            <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden />
          </Link>
        </li>
        <li aria-hidden className={divider} />
        <li>
          <Link href="/entregas" className={row}>
            {icon("bg-amber-600", Truck)}
            <span className="flex-1">Entregas</span>
            <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden />
          </Link>
        </li>
      </ul>

      <ul className="rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
        <li>
          <button type="button" onClick={toggleTheme} className={row} role="switch" aria-checked={theme === "dark"}>
            {icon("bg-slate-700", theme === "dark" ? Moon : Sun)}
            <span className="flex-1">Tema escuro</span>
            <span
              aria-hidden
              className={cn(
                "relative w-[51px] h-[31px] rounded-full transition-colors duration-200",
                theme === "dark" ? "bg-reusa-600 dark:bg-lime-500" : "bg-slate-200"
              )}
            >
              <span
                className={cn(
                  "absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-transform duration-200",
                  theme === "dark" && "translate-x-5"
                )}
              />
            </span>
          </button>
        </li>
        <li aria-hidden className={divider} />
        <li>
          <button type="button" onClick={() => setIsSwitchOpen(true)} className={row}>
            {icon("bg-reusa-700", ArrowLeftRight)}
            <span className="flex-1">Trocar conta de teste</span>
            <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden />
          </button>
        </li>
      </ul>

      <ul className="rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
        <li>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className={cn(row, "justify-center text-rose-600 dark:text-rose-400")}
          >
            <LogOut className="w-5 h-5" aria-hidden />
            <span>Sair da conta</span>
          </button>
        </li>
      </ul>

      <SwitchAccountModal isOpen={isSwitchOpen} onClose={() => setIsSwitchOpen(false)} />
    </div>
  );
}
