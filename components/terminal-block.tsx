import { cn } from "@/lib/utils";

/**
 * Code-editor-style frame with traffic-light dots.
 * Useful for hero blocks, command demos, etc.
 */
export function TerminalBlock({
  title = "patternlab",
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] shadow-2xl shadow-black/40",
        className,
      )}
    >
      <div className="flex h-8 items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-3">
        <span className="h-3 w-3 rounded-full bg-[var(--color-accent-red)]/70" />
        <span className="h-3 w-3 rounded-full bg-[var(--color-accent-yellow)]/70" />
        <span className="h-3 w-3 rounded-full bg-[var(--color-accent-green)]/70" />
        <span className="ml-2 font-mono text-[11px] text-[var(--color-fg-muted)]">
          {title}
        </span>
      </div>
      <div className="px-5 py-4 font-mono text-sm leading-relaxed text-[var(--color-fg)]">
        {children}
      </div>
    </div>
  );
}

/** A single terminal line with prompt prefix. */
export function TerminalLine({
  prompt = "$",
  children,
  comment,
  output,
}: {
  prompt?: string;
  children?: React.ReactNode;
  comment?: string;
  output?: boolean;
}) {
  if (output) {
    return (
      <p className="text-[var(--color-fg-muted)]">
        <span className="mr-2 text-[var(--color-fg-subtle)]">⤷</span>
        {children}
      </p>
    );
  }
  return (
    <p>
      <span className="mr-2 text-[var(--color-accent-green)]">{prompt}</span>
      <span className="text-[var(--color-fg)]">{children}</span>
      {comment && (
        <span className="ml-3 text-[var(--color-fg-subtle)]"># {comment}</span>
      )}
    </p>
  );
}
