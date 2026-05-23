"use client";

import { useTransition } from "react";
import { GlassButton } from "@/components/glass-button";
import { deleteNoteAction } from "@/app/actions/notes";

export function DeleteNoteForm({ id, title }: { id: string; title: string }) {
  const [pending, start] = useTransition();
  function onClick() {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    start(async () => {
      await deleteNoteAction(id);
    });
  }
  return (
    <GlassButton variant="danger" onClick={onClick} disabled={pending}>
      {pending ? "deleting…" : ":d delete"}
    </GlassButton>
  );
}
