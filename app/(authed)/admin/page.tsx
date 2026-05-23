import Link from "next/link";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { Breadcrumb } from "@/components/breadcrumb";
import { getCategoryCounts } from "@/db/queries/notes";
import { getCategoryMeta } from "@/lib/note-categories";

export default async function AdminHomePage() {
  const counts = await getCategoryCounts();
  const total = counts.reduce((acc, c) => acc + c.total, 0);
  const published = counts.reduce((acc, c) => acc + c.published, 0);

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "admin" }]} />

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
            <span className="text-[var(--color-accent-green)]">$</span> sudo admin
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
            // restricted area · authorized via ADMIN_USERNAMES env var
          </p>
        </div>
        <Link href="/admin/notes/new">
          <GlassButton variant="primary">+ new_note</GlassButton>
        </Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="total_notes" value={String(total)} accent="cyan" />
        <Stat label="published" value={String(published)} accent="green" />
        <Stat label="categories" value={String(counts.length)} accent="purple" />
      </div>

      <GlassCard className="!p-0">
        <PanelHeader title="notes_by_category.json" />
        {counts.length === 0 ? (
          <p className="px-5 py-6 font-mono text-xs text-[var(--color-fg-muted)]">
            // no notes yet · run `npm run seed` or click + new_note
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-border-subtle)]">
            {counts.map((c) => {
              const meta = getCategoryMeta(c.category);
              return (
                <li key={c.category}>
                  <Link
                    href={`/admin/notes?category=${c.category}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)]"
                  >
                    <div className="flex items-center gap-3">
                      <span style={{ color: meta.color }}>{meta.glyph}</span>
                      <code className="font-mono text-sm text-[var(--color-fg)]">
                        {c.category}/
                      </code>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-xs text-[var(--color-fg-muted)]">
                      <span>{c.published}/{c.total} published</span>
                      <span className="text-[var(--color-fg-subtle)]">→</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </GlassCard>

      <GlassCard>
        <PanelHeader title="quick_actions" />
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/admin/notes">
            <GlassButton>browse_all_notes</GlassButton>
          </Link>
          <Link href="/admin/notes/new">
            <GlassButton variant="primary">+ new_note</GlassButton>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: "cyan" | "green" | "purple";
}) {
  const colors: Record<typeof accent, string> = {
    cyan: "var(--color-accent-cyan)",
    green: "var(--color-accent-green)",
    purple: "var(--color-accent-purple)",
  } as const;
  return (
    <GlassCard className="!p-4">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
        // {label}
      </p>
      <p
        className="mt-1.5 font-mono text-3xl font-bold tabular-nums"
        style={{ color: colors[accent] }}
      >
        {value}
      </p>
    </GlassCard>
  );
}
