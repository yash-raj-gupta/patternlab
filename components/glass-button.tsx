"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

type Variant = "default" | "primary" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  default:
    "border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-fg)] hover:bg-[var(--color-bg-active)] hover:border-[var(--color-fg-subtle)]",
  primary:
    "border-[var(--color-accent-green)] bg-[var(--color-accent-green)] text-[#07140b] hover:brightness-110 font-semibold",
  danger:
    "border-[var(--color-accent-red)]/50 bg-transparent text-[var(--color-accent-red)] hover:bg-[var(--color-accent-red)]/10",
  ghost:
    "border-transparent bg-transparent text-[var(--color-fg-muted)] hover:bg-[var(--color-bg-active)] hover:text-[var(--color-fg)]",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[11px]",
  md: "h-8 px-3 text-xs",
  lg: "h-10 px-4 text-sm",
};

export const GlassButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
  }
>(function GlassButton(
  { className, variant = "default", size = "md", children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded border font-mono transition-colors duration-150",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
