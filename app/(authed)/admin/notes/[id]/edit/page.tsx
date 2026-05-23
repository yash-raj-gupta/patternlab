import Link from "next/link";
import { notFound } from "next/navigation";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { Breadcrumb } from "@/components/breadcrumb";
import { getNoteById } from "@/db/queries/notes";
import { listCategoryMetas } from "@/lib/note-categories";
import { NoteForm } from "../../form";
import { DeleteNoteForm } from "../../delete-form";

export default async function EditNotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const note = await getNoteById(id);
  if (!note) notFound();

  const categories = listCategoryMetas().map((c) => c.slug);
  if (!categories.includes(note.category)) categories.push(note.category);

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "admin", href: "/admin" },
          { label: "notes", href: "/admin/notes" },
          { label: note.slug },
        ]}
      />

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
            <span className="text-[var(--color-accent-green)]">$</span> vim{" "}
            {note.category}/{note.slug}.md
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
            // editing existing note · last updated{" "}
            {new Date(note.updatedAt).toLocaleString()}
          </p>
        </div>
        <Link href={`/notes/${note.category}/${note.slug}`} target="_blank">
          <GlassButton>view_public ↗</GlassButton>
        </Link>
      </header>

      {saved && (
        <p className="rounded border border-[var(--color-accent-green)]/40 bg-[var(--color-accent-green)]/10 px-3 py-2 font-mono text-xs text-[var(--color-accent-green)]">
          ✓ saved · {new Date().toLocaleTimeString()}
        </p>
      )}

      <GlassCard className="!p-0">
        <PanelHeader title={`${note.category}/${note.slug}.md`} meta="editor" />
        <div className="px-5 py-5">
          <NoteForm
            mode="edit"
            id={note.id}
            categories={categories}
            initial={{
              slug: note.slug,
              category: note.category,
              title: note.title,
              summary: note.summary ?? "",
              contentMd: note.contentMd,
              tags: note.tags ?? [],
              sortOrder: note.sortOrder,
              isPublished: note.isPublished,
            }}
          />
        </div>
      </GlassCard>

      <GlassCard className="border-[var(--color-accent-red)]/30">
        <PanelHeader title="danger_zone" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs text-[var(--color-fg-muted)]">
            // permanent delete · cannot be undone
          </p>
          <DeleteNoteForm id={note.id} title={note.title} />
        </div>
      </GlassCard>
    </div>
  );
}
