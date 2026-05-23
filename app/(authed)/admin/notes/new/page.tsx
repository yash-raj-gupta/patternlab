import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Breadcrumb } from "@/components/breadcrumb";
import { listCategoryMetas } from "@/lib/note-categories";
import { NoteForm } from "../form";

export default function NewNotePage() {
  const categories = listCategoryMetas().map((c) => c.slug);
  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "admin", href: "/admin" },
          { label: "notes", href: "/admin/notes" },
          { label: "new" },
        ]}
      />

      <header>
        <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
          <span className="text-[var(--color-accent-green)]">$</span> touch new_note.md
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
          // create a new markdown document
        </p>
      </header>

      <GlassCard className="!p-0">
        <PanelHeader title="new_note.form" />
        <div className="px-5 py-5">
          <NoteForm
            mode="create"
            categories={categories}
            initial={{
              slug: "",
              category: categories[0] ?? "misc",
              title: "",
              summary: "",
              contentMd: "",
              tags: [],
              sortOrder: 0,
              isPublished: true,
            }}
          />
        </div>
      </GlassCard>
    </div>
  );
}
