import Link from "next/link";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { GlassInput } from "@/components/glass-input";
import { Breadcrumb } from "@/components/breadcrumb";
import { listNotes } from "@/db/queries/notes";
import { listCategoryMetas } from "@/lib/note-categories";

type SearchParams = Promise<{
  category?: string;
  q?: string;
}>;

export default async function AdminNotesListPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const notes = await listNotes({
    category: params.category,
    search: params.q,
  });
  const categories = listCategoryMetas();

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "admin", href: "/admin" },
          { label: "notes" },
        ]}
      />

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
            <span className="text-[var(--color-accent-green)]">$</span> notes/
            <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-[var(--color-fg)] align-middle" />
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
            // {notes.length} {notes.length === 1 ? "entry" : "entries"}
          </p>
        </div>
        <Link href="/admin/notes/new">
          <GlassButton variant="primary">+ new_note</GlassButton>
        </Link>
      </header>

      <GlassCard className="!p-0">
        <PanelHeader title="filters.config" />
        <form className="flex flex-wrap items-end gap-3 px-5 py-4">
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
              // search
            </label>
            <GlassInput
              type="search"
              name="q"
              defaultValue={params.q ?? ""}
              placeholder="title or slug…"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
              // category
            </label>
            <select
              name="category"
              defaultValue={params.category ?? ""}
              className="h-[38px] rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 font-mono text-sm text-[var(--color-fg)] focus:border-[var(--color-border-focus)] focus:outline-none"
            >
              <option value="">all</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.slug}
                </option>
              ))}
            </select>
          </div>
          <GlassButton type="submit">apply</GlassButton>
        </form>
      </GlassCard>

      <GlassCard className="!p-0 overflow-hidden">
        <div className="hidden items-center gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-2 font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)] sm:flex">
          <span className="w-32">category</span>
          <span className="flex-1">title</span>
          <span className="w-16 text-right">read</span>
          <span className="w-20 text-right">status</span>
        </div>
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {notes.map((n) => (
            <li key={n.id}>
              <Link
                href={`/admin/notes/${n.id}/edit`}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-2.5 transition-colors hover:bg-[var(--color-bg-active)]"
              >
                <code className="w-32 shrink-0 font-mono text-xs text-[var(--color-fg-muted)]">
                  {n.category}/
                </code>
                <span className="min-w-0 flex-1 font-mono text-sm text-[var(--color-fg)]">
                  {n.title}{" "}
                  <span className="text-[var(--color-fg-subtle)]">
                    · {n.slug}
                  </span>
                </span>
                <span className="w-16 shrink-0 text-right font-mono text-[11px] text-[var(--color-fg-subtle)]">
                  {n.readingMinutes ? `~${n.readingMinutes}m` : ""}
                </span>
                <span className="w-20 shrink-0 text-right font-mono text-[10px] uppercase tracking-wider">
                  {n.isPublished ? (
                    <span className="text-[var(--color-accent-green)]">✓ pub</span>
                  ) : (
                    <span className="text-[var(--color-fg-subtle)]">○ draft</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
          {notes.length === 0 && (
            <li className="px-5 py-6 font-mono text-xs text-[var(--color-fg-muted)]">
              // no matches
            </li>
          )}
        </ul>
      </GlassCard>
    </div>
  );
}
