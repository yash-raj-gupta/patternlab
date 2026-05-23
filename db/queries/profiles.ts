import { db } from "@/db/client";
import { profiles, type NewProfile } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function getProfileByUserId(userId: string) {
  const rows = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function getProfileByUsername(username: string) {
  const rows = await db
    .select()
    .from(profiles)
    .where(sql`lower(${profiles.username}) = ${username.toLowerCase()}`)
    .limit(1);
  return rows[0] ?? null;
}

export async function createProfile(input: NewProfile) {
  const [row] = await db.insert(profiles).values(input).returning();
  return row;
}

export async function ensureProfile(input: NewProfile) {
  const existing = await getProfileByUserId(input.userId);
  if (existing) return existing;
  return createProfile(input);
}

export async function updateProfile(
  userId: string,
  patch: Partial<Omit<NewProfile, "userId" | "createdAt">>,
) {
  const [row] = await db
    .update(profiles)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(profiles.userId, userId))
    .returning();
  return row;
}
