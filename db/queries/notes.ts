import { db } from "@/db/client";
import { notes, type NewNote } from "@/db/schema";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";

export async function listNotes(opts: {
  category?: string;
  publishedOnly?: boolean;
  search?: string;
  limit?: number;
} = {}) {
  const conds = [];
  if (opts.category) conds.push(eq(notes.category, opts.category));
  if (opts.publishedOnly) conds.push(eq(notes.isPublished, true));
  if (opts.search) {
    const q = `%${opts.search}%`;
    conds.push(
      or(
        ilike(notes.title, q),
        ilike(notes.slug, q),
        ilike(notes.summary, q),
      )!,
    );
  }
  return db
    .select({
      id: notes.id,
      slug: notes.slug,
      category: notes.category,
      title: notes.title,
      summary: notes.summary,
      tags: notes.tags,
      sortOrder: notes.sortOrder,
      readingMinutes: notes.readingMinutes,
      isPublished: notes.isPublished,
      updatedAt: notes.updatedAt,
    })
    .from(notes)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(asc(notes.category), asc(notes.sortOrder), asc(notes.title))
    .limit(opts.limit ?? 500);
}

export async function getNoteById(id: string) {
  const rows = await db.select().from(notes).where(eq(notes.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getNoteByCategoryAndSlug(category: string, slug: string) {
  const rows = await db
    .select()
    .from(notes)
    .where(and(eq(notes.category, category), eq(notes.slug, slug)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getCategoryCounts() {
  return db
    .select({
      category: notes.category,
      total: sql<number>`count(*)::int`,
      published: sql<number>`count(*) filter (where ${notes.isPublished})::int`,
      lastUpdated: sql<Date>`max(${notes.updatedAt})`,
    })
    .from(notes)
    .groupBy(notes.category)
    .orderBy(asc(notes.category));
}

export async function getNeighbours(category: string, sortOrder: number) {
  // Previous: same category, sort_order < current, max
  const prev = await db
    .select({ slug: notes.slug, title: notes.title, sortOrder: notes.sortOrder })
    .from(notes)
    .where(
      and(
        eq(notes.category, category),
        eq(notes.isPublished, true),
        sql`${notes.sortOrder} < ${sortOrder}`,
      ),
    )
    .orderBy(desc(notes.sortOrder))
    .limit(1);

  const next = await db
    .select({ slug: notes.slug, title: notes.title, sortOrder: notes.sortOrder })
    .from(notes)
    .where(
      and(
        eq(notes.category, category),
        eq(notes.isPublished, true),
        sql`${notes.sortOrder} > ${sortOrder}`,
      ),
    )
    .orderBy(asc(notes.sortOrder))
    .limit(1);

  return { prev: prev[0] ?? null, next: next[0] ?? null };
}

export async function incrementViewCount(id: string) {
  await db
    .update(notes)
    .set({ viewCount: sql`${notes.viewCount} + 1` })
    .where(eq(notes.id, id));
}

export async function createNote(input: NewNote) {
  const [row] = await db.insert(notes).values(input).returning();
  return row;
}

export async function updateNote(
  id: string,
  patch: Partial<Omit<NewNote, "id" | "createdAt">>,
) {
  const [row] = await db
    .update(notes)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(notes.id, id))
    .returning();
  return row;
}

export async function deleteNote(id: string) {
  await db.delete(notes).where(eq(notes.id, id));
}
