"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GlassButton } from "@/components/glass-button";
import { GlassInput, GlassSelect, GlassTextarea } from "@/components/glass-input";
import { Markdown } from "@/lib/markdown";
import { createNoteAction, updateNoteAction } from "@/app/actions/notes";

type FormState = {
  slug: string;
  category: string;
  title: string;
  summary: string;
  contentMd: string;
  tags: string[];
  sortOrder: number;
  isPublished: boolean;
};

export function NoteForm({
  mode,
  id,
  categories,
  initial,
}: {
  mode: "create" | "edit";
  id?: string;
  categories: string[];
  initial: FormState;
}) {
  const router = useRouter();
  const [state, setState] = useState<FormState>(initial);
  const [tagsInput, setTagsInput] = useState((initial.tags ?? []).join(", "));
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const tags = useMemo(
    () =>
      tagsInput
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    [tagsInput],
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      try {
        const payload = { ...state, tags };
        if (mode === "create") {
          await createNoteAction(payload);
        } else if (id) {
          await updateNoteAction(id, payload);
          router.refresh();
        }

      } catch (err) {
        setError(err instanceof Error ? err.message : "save failed");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="title" className="sm:col-span-2">
          <GlassInput
            value={state.title}
            onChange={(e) => setState({ ...state, title: e.target.value })}
            required
          />
        </Field>
        <Field label="slug">
          <GlassInput
            value={state.slug}
            onChange={(e) => setState({ ...state, slug: e.target.value })}
            placeholder="auto from title if empty"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="category">
          <GlassSelect
            value={state.category}
            onChange={(e) => setState({ ...state, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </GlassSelect>
        </Field>
        <Field label="sort_order">
          <GlassInput
            type="number"
            value={state.sortOrder}
            onChange={(e) =>
              setState({ ...state, sortOrder: Number(e.target.value) || 0 })
            }
          />
        </Field>
        <label className="mt-6 flex cursor-pointer items-center gap-2 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs transition-colors hover:border-[var(--color-fg-subtle)]">
          <input
            type="checkbox"
            checked={state.isPublished}
            onChange={(e) => setState({ ...state, isPublished: e.target.checked })}
            className="h-3.5 w-3.5 accent-[var(--color-accent-green)]"
          />
          <span className="text-[var(--color-fg-muted)]">is_published</span>
        </label>
      </div>

      <Field label="summary (optional)">
        <GlassInput
          value={state.summary}
          onChange={(e) => setState({ ...state, summary: e.target.value })}
          placeholder="one-line description shown on lists"
        />
      </Field>

      <Field label="tags (comma-separated, lowercase)">
        <GlassInput
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="patterns, bfs, mobile"
        />
      </Field>

      <div>
        <div className="mb-2 flex items-center gap-1">
          <Tab active={tab === "write"} onClick={() => setTab("write")}>
            ▸ write
          </Tab>
          <Tab active={tab === "preview"} onClick={() => setTab("preview")}>
            ▸ preview
          </Tab>
          <span className="ml-auto font-mono text-[11px] text-[var(--color-fg-subtle)]">
            {state.contentMd.length.toLocaleString()} chars
          </span>
        </div>
        {tab === "write" ? (
          <GlassTextarea
            rows={20}
            value={state.contentMd}
            onChange={(e) => setState({ ...state, contentMd: e.target.value })}
            placeholder="# Heading&#10;&#10;Markdown content here…"
            className="!leading-relaxed"
            required
          />
        ) : (
          <div className="prose min-h-[420px] rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-4">
            {state.contentMd ? (
              <Markdown>{state.contentMd}</Markdown>
            ) : (
              <p className="font-mono text-xs text-[var(--color-fg-muted)]">
                // nothing to preview
              </p>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="rounded border border-[var(--color-accent-red)]/40 bg-[var(--color-accent-red)]/10 px-3 py-2 font-mono text-xs text-[var(--color-accent-red)]">
          // error: {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--color-border)] pt-5">
        <GlassButton type="button" variant="ghost" onClick={() => router.back()}>
          cancel
        </GlassButton>
        <GlassButton type="submit" variant="primary" disabled={pending}>
          {pending ? "saving…" : mode === "create" ? ":w create" : ":w save"}
        </GlassButton>
      </div>
    </form>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
        // {label}
      </label>
      {children}
    </div>
  );
}

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-t border-b-2 px-3 py-1.5 font-mono text-xs transition-colors ${
        active
          ? "border-[var(--color-accent-blue)] bg-[var(--color-bg)] text-[var(--color-fg)]"
          : "border-transparent text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
      }`}
    >
      {children}
    </button>
  );
}
