"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  ConditionState,
  ListingStatus,
  CONDITION_TOKENS,
  STATUS_TOKENS,
} from "@/lib/tokens";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "condition" | "status" | "lime" | "emerald";
  condition?: ConditionState;
  status?: ListingStatus;
  size?: "sm" | "md" | "lg";
}

export function Badge({
  className,
  variant = "default",
  condition,
  status,
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-xs font-medium",
    lg: "px-3 py-1.5 text-sm font-medium",
  }[size];

  if (condition && CONDITION_TOKENS[condition]) {
    const style = CONDITION_TOKENS[condition];
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors",
          sizeClasses,
          style.bg,
          style.text,
          style.border,
          className
        )}
        {...props}
      >
        <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
        {children || style.label}
      </span>
    );
  }

  if (status && STATUS_TOKENS[status]) {
    const style = STATUS_TOKENS[status];
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors",
          sizeClasses,
          style.bg,
          style.text,
          style.border,
          className
        )}
        {...props}
      >
        <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
        {children || style.label}
      </span>
    );
  }

  const variantClasses = {
    default: "bg-reusa-100 text-reusa-800 dark:bg-reusa-950 dark:text-reusa-200 border-reusa-200 dark:border-reusa-800",
    outline: "bg-transparent border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300",
    lime: "bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-200 border-lime-300 dark:border-lime-800",
    emerald: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800",
    condition: "",
    status: "",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-medium",
        sizeClasses,
        variantClasses,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
