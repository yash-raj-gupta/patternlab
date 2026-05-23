import { cn } from "@/lib/utils";
import * as React from "react";

const baseField =
  "w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:border-[var(--color-border-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--color-border-focus)] transition-colors duration-150";

export const GlassInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function GlassInput({ className, ...props }, ref) {
  return <input ref={ref} className={cn(baseField, className)} {...props} />;
});

export const GlassTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function GlassTextarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(baseField, "resize-y leading-relaxed", className)}
      {...props}
    />
  );
});

export const GlassSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function GlassSelect({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(baseField, "[&>option]:bg-[var(--color-bg-elevated)]", className)}
      {...props}
    >
      {children}
    </select>
  );
});
