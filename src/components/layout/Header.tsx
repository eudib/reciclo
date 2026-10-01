"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, Moon, Sun } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useAuthStore } from "@/lib/auth/auth-store";
import { cn } from "@/lib/utils";
import { mobileRoute } from "./routes";

/*
 * Barra de navegação do celular, no jeito do iOS: transparente sobre o título
 * grande da página e, depois de rolar, vira vidro fosco com o título pequeno no centro.
 */
export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const route = mobileRoute(pathname);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (route.fullscreen) return null;

  const goBack = () => {
    if (route.back?.href) router.push(route.back.href);
    else if (window.history.length > 1) router.back();
    else router.push("/explorar");
  };

  return (
    <header
      className={cn(
        "md:hidden sticky top-0 z-30 pt-[env(safe-area-inset-top)] transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled ? "glass-bar shadow-[0_0.5px_0_var(--hairline)]" : "bg-background"
      )}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center h-12 px-2">
        <div className="flex items-center min-w-0">
          {route.back ? (
            <button
              type="button"
              onClick={goBack}
              className="press flex items-center h-11 pr-2 -ml-1 text-[17px] text-reusa-700 dark:text-lime-400"
            >
              <ChevronLeft className="w-7 h-7 -mr-0.5" strokeWidth={2.25} aria-hidden />
              <span className="truncate">{route.back.label}</span>
            </button>
          ) : (
            <span
              className={cn(
                "pl-2 transition-opacity duration-200",
                scrolled ? "opacity-0 pointer-events-none" : "opacity-100"
              )}
            >
              <Logo size="sm" variant="mark-and-text" href="/explorar" />
            </span>
          )}
        </div>

        <p
          aria-hidden={!scrolled}
          className={cn(
            "text-[17px] font-semibold text-slate-950 dark:text-white [font-stretch:100%] truncate max-w-[50vw] transition-[opacity,transform] duration-200",
            scrolled ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
          )}
        >
          {route.title}
        </p>

        <div className="flex items-center justify-end">
          <button
            onClick={toggleTheme}
            className="press w-11 h-11 grid place-items-center rounded-full text-slate-600 dark:text-slate-300"
            aria-label={theme === "dark" ? "Usar tema claro" : "Usar tema escuro"}
          >
            {theme === "dark" ? <Sun className="w-[22px] h-[22px]" /> : <Moon className="w-[22px] h-[22px]" />}
          </button>

          {user && (
            <Link href="/perfil" className="press w-11 h-11 grid place-items-center rounded-full" aria-label="Abrir perfil">
              <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
