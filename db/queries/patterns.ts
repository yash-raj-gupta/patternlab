import { db } from "@/db/client";
import { patterns } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export async function listPatterns() {
  return db.select().from(patterns).orderBy(asc(patterns.displayOrder));
}

export async function getPatternBySlug(slug: string) {
  const rows = await db.select().from(patterns).where(eq(patterns.slug, slug)).limit(1);
  return rows[0] ?? null;
}
