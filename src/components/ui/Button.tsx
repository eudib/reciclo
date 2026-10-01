"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { motion, HTMLMotionProps } from "motion/react";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref" | "children"> {
  children?: React.ReactNode;
  variant?:
    | "primary"
    | "secondary"
    | "accent"
    | "outline"
    | "ghost"
    | "danger"
    | "soft";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      whileHover,
      whileTap,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-reusa-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer";

    const variantStyles = {
      primary:
        "bg-reusa-700 text-white hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 dark:hover:bg-reusa-200",
      secondary:
        "bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
      accent:
        "bg-lime-400 text-lime-950 hover:bg-lime-300",
      outline:
        "border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 dark:bg-transparent dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800",
      ghost:
        "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300",
      danger:
        "bg-rose-700 text-white hover:bg-rose-800 dark:bg-rose-400 dark:text-slate-950 dark:hover:bg-rose-300",
      soft:
        "bg-reusa-50 text-reusa-800 hover:bg-reusa-100 dark:bg-reusa-950 dark:text-reusa-200 dark:hover:bg-reusa-900",
    }[variant];

    const sizeStyles = {
      // No celular todo botão tem pelo menos 40–44px de altura para o dedo
      sm: "h-10 sm:h-8 px-3.5 sm:px-3 text-sm sm:text-xs gap-1.5",
      md: "h-11 sm:h-10 px-4 text-[15px] sm:text-sm gap-2",
      lg: "h-[50px] sm:h-12 px-5 text-base sm:text-[15px] gap-2.5",
      icon: "h-11 w-11 sm:h-10 sm:w-10 p-0",
    }[size];

    const isDisabled = disabled || isLoading;

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        whileHover={isDisabled ? undefined : whileHover}
        whileTap={isDisabled ? undefined : whileTap ?? { scale: 0.98 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={cn(baseStyles, variantStyles, sizeStyles, className)}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";

