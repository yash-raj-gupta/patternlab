"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { GlassInput, GlassSelect, GlassTextarea } from "@/components/glass-input";
import { finishAttempt, updateAttempt } from "@/app/actions/attempts";

type Initial = {
  status: "solved" | "gave_up" | "abandoned";
  language: string;
  notesMd: string;
  codeSnapshot: string;
  confidence: number;
  usedHints: boolean;
  lookedUpSolution: boolean;
};

export function AttemptForm({
  attemptId,
  initial,
  live,
}: {
  attemptId: string;
  initial: Initial;
  live: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [state, setState] = useState<Initial>(initial);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      try {
        if (live) {
          await finishAttempt({ attemptId, ...state });
        } else {
          await updateAttempt({ attemptId, ...state });
        }
        router.push("/dashboard");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  return (
    <GlassCard className="!p-0">
      <PanelHeader title={live ? "finish_attempt.form" : "edit_attempt.form"} />
      <form onSubmit={submit} className="space-y-5 px-5 py-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="outcome">
            <GlassSelect
              value={state.status}
              onChange={(e) =>
                setState({ ...state, status: e.target.value as Initial["status"] })
              }
            >
              <option value="solved">✓ solved</option>
              <option value="gave_up">◌ gave up</option>
              <option value="abandoned">○ abandoned</option>
            </GlassSelect>
          </Field>
          <Field label="language">
            <GlassSelect
              value={state.language}
              onChange={(e) => setState({ ...state, language: e.target.value })}
            >
              <option value="">— pick one —</option>
              <option value="python">python</option>
              <option value="cpp">cpp</option>
              <option value="java">java</option>
              <option value="javascript">javascript</option>
              <option value="typescript">typescript</option>
              <option value="go">go</option>
              <option value="rust">rust</option>
              <option value="other">other</option>
            </GlassSelect>
          </Field>
        </div>

        <Field label="notes.md">
          <GlassTextarea
            rows={4}
            value={state.notesMd}
            onChange={(e) => setState({ ...state, notesMd: e.target.value })}
            placeholder="// what did you learn? mistakes? pattern recognized?"
          />
        </Field>

        <Field label="code_snapshot">
          <GlassTextarea
            rows={10}
            value={state.codeSnapshot}
            onChange={(e) => setState({ ...state, codeSnapshot: e.target.value })}
            placeholder="// paste your final solution"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="confidence (1-5)">
            <GlassInput
              type="number"
              min={1}
              max={5}
              value={state.confidence}
              onChange={(e) =>
                setState({ ...state, confidence: Number(e.target.value) || 1 })
              }
            />
          </Field>
          <Toggle
            label="used_hints"
            checked={state.usedHints}
            onChange={(v) => setState({ ...state, usedHints: v })}
          />
          <Toggle
            label="looked_up_solution"
            checked={state.lookedUpSolution}
            onChange={(v) => setState({ ...state, lookedUpSolution: v })}
          />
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
            {pending ? "saving…" : live ? ":w finish" : ":w save"}
          </GlassButton>
        </div>
      </form>
    </GlassCard>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
        // {label}
      </label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs transition-colors hover:border-[var(--color-fg-subtle)]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 accent-[var(--color-accent-green)]"
      />
      <span className="text-[var(--color-fg-muted)]">{label}</span>
    </label>
  );
}
