import { cn } from "@/lib/utils";

const difficultyStyles: Record<string, string> = {
  easy: "border-[var(--color-accent-green)]/40 text-[var(--color-accent-green)] bg-[var(--color-accent-green)]/10",
  medium: "border-[var(--color-accent-yellow)]/40 text-[var(--color-accent-yellow)] bg-[var(--color-accent-yellow)]/10",
  hard: "border-[var(--color-accent-red)]/40 text-[var(--color-accent-red)] bg-[var(--color-accent-red)]/10",
};

export function DifficultyBadge({
  difficulty,
}: {
  difficulty: "easy" | "medium" | "hard";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        difficultyStyles[difficulty],
      )}
    >
      {difficulty}
    </span>
  );
}

export function PatternBadge({
  name,
  colorHex,
  small,
}: {
  name: string;
  colorHex?: string | null;
  small?: boolean;
}) {
  const style = colorHex
    ? {
        borderColor: `${colorHex}55`,
        color: colorHex,
        backgroundColor: `${colorHex}14`,
      }
    : undefined;
  return (
    <span
      style={style}
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono lowercase tracking-tight",
        small ? "text-[10px]" : "text-[11px]",
        !style && "border-[var(--color-border)] bg-[var(--color-bg-active)] text-[var(--color-fg-muted)]",
      )}
    >
      {name}
    </span>
  );
}

const statusStyles: Record<string, string> = {
  in_progress:
    "border-[var(--color-accent-blue)]/40 text-[var(--color-accent-blue)] bg-[var(--color-accent-blue)]/10",
  solved:
    "border-[var(--color-accent-green)]/40 text-[var(--color-accent-green)] bg-[var(--color-accent-green)]/10",
  gave_up:
    "border-[var(--color-accent-yellow)]/40 text-[var(--color-accent-yellow)] bg-[var(--color-accent-yellow)]/10",
  abandoned:
    "border-[var(--color-border)] bg-transparent text-[var(--color-fg-subtle)]",
};

const statusGlyph: Record<string, string> = {
  in_progress: "●",
  solved: "✓",
  gave_up: "◌",
  abandoned: "○",
};

const statusLabel: Record<string, string> = {
  in_progress: "in_progress",
  solved: "solved",
  gave_up: "gave_up",
  abandoned: "abandoned",
};

export function StatusBadge({ status }: { status: keyof typeof statusStyles }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
        statusStyles[status],
      )}
    >
      <span>{statusGlyph[status]}</span>
      <span>{statusLabel[status]}</span>
    </span>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-sm border border-[var(--color-border)] bg-[var(--color-bg)] px-1 font-mono text-[10px] text-[var(--color-fg-muted)]">
      {children}
    </kbd>
  );
}
