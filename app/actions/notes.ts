"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { isAdmin } from "@/lib/admin";
import { slugify } from "@/lib/utils";
import { adminMutationLimiter, RateLimitError } from "@/lib/ratelimit";
import {
  createNote as dbCreateNote,
  deleteNote as dbDeleteNote,
  getNoteById,
  updateNote as dbUpdateNote,
} from "@/db/queries/notes";

// ─── Validation ───────────────────────────────────────

// Slug: lowercase alphanumeric + hyphens, 1-100 chars
const slugLike = z
  .string()
  .max(120)
  .regex(/^[a-z0-9-]*$/i, "slug may only contain letters, digits, and hyphens");

const NoteInputSchema = z.object({
  slug: slugLike,
  category: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/i, "category may only contain letters, digits, and hyphens"),
  title: z.string().min(1).max(200),
  summary: z.string().max(400).optional().or(z.literal("")),
  contentMd: z.string().min(1).max(500_000), // ~500kb cap
  tags: z.array(z.string().max(40)).max(16).optional(),
  sortOrder: z.number().int().min(-1000).max(100_000).optional(),
  isPublished: z.boolean().optional(),
});

type NoteInput = z.infer<typeof NoteInputSchema>;

const IdSchema = z.string().uuid();

function estimateReadingMinutes(md: string): number {
  const words = md.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function normalize(input: NoteInput) {
  const slug = slugify(input.slug || input.title);
  const category = slugify(input.category || "misc");
  const tags = (input.tags ?? [])
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 16);
  return {
    slug,
    category,
    title: input.title.trim(),
    summary: input.summary?.trim() || null,
    contentMd: input.contentMd,
    tags,
    sortOrder: input.sortOrder ?? 0,
    isPublished: input.isPublished ?? true,
  };
}

async function gateAdmin() {
  if (!(await isAdmin())) throw new Error("forbidden");
  const a = await auth();
  const ident = a.userId ?? "anon";
  const rl = await adminMutationLimiter.check(ident);
  if (!rl.ok) throw new RateLimitError(rl.resetMs);
}

// ─── Actions ───────────────────────────────────────

export async function createNoteAction(raw: unknown) {
  await gateAdmin();
  const parsed = NoteInputSchema.parse(raw);
  const data = normalize(parsed);
  const created = await dbCreateNote({
    ...data,
    readingMinutes: estimateReadingMinutes(data.contentMd),
  });
  revalidatePath("/notes");
  revalidatePath(`/notes/${created.category}`);
  revalidatePath("/admin/notes");
  redirect(`/admin/notes/${created.id}/edit?saved=1`);
}

export async function updateNoteAction(rawId: unknown, rawInput: unknown) {
  await gateAdmin();
  const id = IdSchema.parse(rawId);
  const parsed = NoteInputSchema.parse(rawInput);
  const data = normalize(parsed);

  const existing = await getNoteById(id);
  if (!existing) throw new Error("note not found");

  const updated = await dbUpdateNote(id, {
    ...data,
    readingMinutes: estimateReadingMinutes(data.contentMd),
  });

  revalidatePath("/notes");
  revalidatePath(`/notes/${existing.category}`);
  revalidatePath(`/notes/${existing.category}/${existing.slug}`);
  if (updated && (updated.category !== existing.category || updated.slug !== existing.slug)) {
    revalidatePath(`/notes/${updated.category}`);
    revalidatePath(`/notes/${updated.category}/${updated.slug}`);
  }
  revalidatePath("/admin/notes");
  return { ok: true };
}

export async function deleteNoteAction(rawId: unknown) {
  await gateAdmin();
  const id = IdSchema.parse(rawId);
  const existing = await getNoteById(id);
  if (!existing) return { ok: true };
  await dbDeleteNote(id);
  revalidatePath("/notes");
  revalidatePath(`/notes/${existing.category}`);
  revalidatePath("/admin/notes");
  redirect("/admin/notes");
}
