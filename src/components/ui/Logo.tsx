"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "icon" | "mark-and-text";
  size?: "sm" | "md" | "lg" | "xl";
  href?: string | false;
  className?: string;
  /** "onDark" força a versão de texto branco, para fundos escuros em qualquer tema. */
  tone?: "auto" | "onDark";
}

/** Logo original do ReCiclo (public/logo.png, logo-dark.png e logo-icon.png). */
export function Logo({
  variant = "mark-and-text",
  size = "md",
  href = "/explorar",
  className,
  tone = "auto",
}: LogoProps) {
  const sizeConfig = {
    sm: { full: "h-8", icon: "w-8 h-8" },
    md: { full: "h-11", icon: "w-10 h-10" },
    lg: { full: "h-14", icon: "w-14 h-14" },
    xl: { full: "h-20", icon: "w-20 h-20" },
  }[size];

  const content = (
    <span className={cn("inline-flex flex-col items-start select-none", className)}>
      {variant === "icon" ? (
        <img
          src="/logo-icon.png"
          alt="ReCiclo"
          className={cn("object-contain", sizeConfig.icon)}
        />
      ) : tone === "onDark" ? (
        <img
          src="/logo-dark.png"
          alt="ReCiclo"
          className={cn("w-auto object-contain", sizeConfig.full)}
        />
      ) : (
        <>
          <img
            src="/logo.png"
            alt="ReCiclo"
            className={cn("w-auto object-contain dark:hidden", sizeConfig.full)}
          />
          <img
            src="/logo-dark.png"
            alt="ReCiclo"
            className={cn("w-auto object-contain hidden dark:block", sizeConfig.full)}
          />
        </>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex rounded-md" aria-label="ReCiclo, ir para o início">
        {content}
      </Link>
    );
  }

  return content;
}
