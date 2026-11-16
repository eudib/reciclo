import React from "react";
import { cn } from "@/lib/utils";
import { CONDITION_GRADE, ConditionState } from "@/lib/tokens";

interface ConditionTagProps {
  condition: ConditionState;
  size?: "sm" | "lg";
  tilt?: boolean;
  /** Em telas de celular, encolhe a etiqueta e esconde as barrinhas para caber em cards estreitos. */
  compactOnMobile?: boolean;
  className?: string;
}

/**
 * Etiqueta de papel kraft, como as que se amarram em móveis doados.
 * O furo é recortado com máscara, então o que está atrás aparece por ele.
 */
export function ConditionTag({
  condition,
  size = "sm",
  tilt = true,
  compactOnMobile = false,
  className,
}: ConditionTagProps) {
  const grade = CONDITION_GRADE[condition] ?? 3;
  const isLarge = size === "lg";
  const compact = compactOnMobile && !isLarge;
  const notch = isLarge ? 14 : 10;
  const hole = isLarge ? 4 : 3;

  const shape: React.CSSProperties = {
    clipPath: `polygon(${notch}px 0, 100% 0, 100% 100%, ${notch}px 100%, 0 50%)`,
    WebkitMaskImage: `radial-gradient(circle at ${notch}px 50%, transparent ${hole}px, #000 ${hole + 0.5}px)`,
    maskImage: `radial-gradient(circle at ${notch}px 50%, transparent ${hole}px, #000 ${hole + 0.5}px)`,
  };

  return (
    <span
      className={cn(
        "inline-block [filter:drop-shadow(0_1px_1px_rgba(61,44,28,0.35))]",
        tilt && "-rotate-2",
        className
      )}
      aria-label={`Estado: ${condition}, nota ${grade} de 6`}
      role="img"
    >
      <span
        style={shape}
        className={cn(
          "flex items-center bg-kraft-300 text-kraft-900",
          isLarge
            ? "gap-3 pl-8 pr-4 py-2.5"
            : compact
              ? "gap-2 pl-[19px] pr-2.5 py-1.5 sm:pl-[22px] sm:pr-3"
              : "gap-2 pl-[22px] pr-3 py-1.5"
        )}
      >
        <span
          className={cn(
            "font-bold leading-none whitespace-nowrap font-display",
            isLarge ? "text-2xl" : compact ? "text-[13px] sm:text-sm" : "text-sm"
          )}
        >
          {condition}
        </span>
        <span className={cn("items-end gap-[2px]", compact ? "hidden sm:flex" : "flex")} aria-hidden>
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "rounded-[1px]",
                isLarge ? "w-[4px]" : "w-[3px]",
                i < grade ? "bg-kraft-900" : "bg-kraft-900/20"
              )}
              style={{ height: (isLarge ? 6 : 4) + i * (isLarge ? 2 : 1.3) }}
            />
          ))}
        </span>
      </span>
    </span>
  );
}
