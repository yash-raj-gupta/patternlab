import { cn } from "@/lib/utils";
import * as React from "react";

/**
 * Panel — code-editor-style container.
 * Sharp 1px borders, no glass blur, subtle elevated bg.
 * (File still named glass-card.tsx for backwards-compat with imports.)
 */
export function GlassCard({
  className,
  children,
  hover = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-5",
        hover && "transition-colors duration-150 hover:border-[var(--color-fg-subtle)] hover:bg-[var(--color-bg-active)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Header strip for a panel (mimics editor file header) */
export function PanelHeader({
  title,
  meta,
  className,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "-mx-5 -mt-5 mb-5 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-2.5 font-mono text-xs",
        className,
      )}
    >
      <span className="text-[var(--color-fg-muted)]">{title}</span>
      {meta && <span className="text-[var(--color-fg-subtle)]">{meta}</span>}
    </div>
  );
}
