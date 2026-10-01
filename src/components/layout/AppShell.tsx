"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { OnboardingModal } from "../onboarding/OnboardingModal";
import { useAuthStore } from "@/lib/auth/auth-store";
import { initDatabase } from "@/lib/db/storage";
import { cn } from "@/lib/utils";
import { mobileRoute } from "./routes";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { refreshUser } = useAuthStore();
  const isAuthPage = pathname === "/login" || pathname === "/cadastro";
  const route = mobileRoute(pathname);

  useEffect(() => {
    initDatabase();
    refreshUser();
  }, [refreshUser]);

  if (isAuthPage) {
    return <main className="min-h-screen bg-background">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-background text-slate-900 dark:text-slate-100 flex flex-col">
      <Sidebar />
      <Header />
      <div className="flex-1 md:pl-64 flex flex-col">
        <main
          className={cn(
            "flex-1 md:pb-16 px-4 sm:px-6 lg:px-10 2xl:px-14 w-full pt-2 sm:pt-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-6 sm:pr-6 lg:pl-10 lg:pr-10 2xl:pl-14 2xl:pr-14",
            // Espaço para a barra de abas flutuante (ou a barra de ação das telas de detalhe)
            route.back ? "pb-[calc(env(safe-area-inset-bottom)+7rem)]" : "pb-[calc(env(safe-area-inset-bottom)+6.5rem)]"
          )}
        >
          {children}
        </main>
      </div>
      <BottomNav />
      <OnboardingModal />
    </div>
  );
}
