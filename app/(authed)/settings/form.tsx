"use client";

import { useState, useTransition } from "react";
import { GlassButton } from "@/components/glass-button";
import { GlassInput, GlassSelect, GlassTextarea } from "@/components/glass-input";
import { updateMyProfile } from "@/app/actions/profile";

type Initial = {
  username: string;
  displayName: string;
  bio: string;
  isPublic: boolean;
  targetRole: string;
  targetDate: string;
  timezone: string;
};

export function SettingsForm({ initial }: { initial: Initial }) {
  const [state, setState] = useState<Initial>(initial);
  const [pending, start] = useTransition();
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      await updateMyProfile({
        ...state,
        targetDate: state.targetDate || null,
      });
      setSavedAt(new Date());
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="username">
          <GlassInput
            value={state.username}
            onChange={(e) => setState({ ...state, username: e.target.value })}
            required
          />
        </Field>
        <Field label="display_name">
          <GlassInput
            value={state.displayName}
            onChange={(e) => setState({ ...state, displayName: e.target.value })}
            required
          />
        </Field>
      </div>

      <Field label="bio">
        <GlassTextarea
          rows={3}
          value={state.bio}
          onChange={(e) => setState({ ...state, bio: e.target.value })}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="target_role">
          <GlassInput
            placeholder="Google L3 SWE"
            value={state.targetRole}
            onChange={(e) => setState({ ...state, targetRole: e.target.value })}
          />
        </Field>
        <Field label="target_date">
          <GlassInput
            type="date"
            value={state.targetDate}
            onChange={(e) => setState({ ...state, targetDate: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="timezone">
          <GlassSelect
            value={state.timezone}
            onChange={(e) => setState({ ...state, timezone: e.target.value })}
          >
            {[
              "UTC",
              "Asia/Kolkata",
              "Asia/Singapore",
              "Asia/Tokyo",
              "Europe/London",
              "Europe/Berlin",
              "America/Los_Angeles",
              "America/New_York",
              "America/Chicago",
              "Australia/Sydney",
            ].map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </GlassSelect>
        </Field>
        <label className="mt-6 flex cursor-pointer items-center gap-2 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 font-mono text-xs transition-colors hover:border-[var(--color-fg-subtle)]">
          <input
            type="checkbox"
            checked={state.isPublic}
            onChange={(e) => setState({ ...state, isPublic: e.target.checked })}
            className="h-3.5 w-3.5 accent-[var(--color-accent-green)]"
          />
          <span className="text-[var(--color-fg-muted)]">
            is_public · /u/{state.username || "<username>"}
          </span>
        </label>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-5">
        <p className="font-mono text-[11px] text-[var(--color-fg-subtle)]">
          {savedAt ? `// saved at ${savedAt.toLocaleTimeString()}` : ""}
        </p>
        <GlassButton type="submit" variant="primary" disabled={pending}>
          {pending ? "saving…" : ":w save"}
        </GlassButton>
      </div>
    </form>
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
