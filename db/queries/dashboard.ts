import { db } from "@/db/client";
import { attempts, problems, patterns, dailyActivity } from "@/db/schema";
import { and, eq, sql, gte, desc } from "drizzle-orm";

export async function getHeatmap(userId: string, days = 365) {
  const since = new Date();
  since.setDate(since.getDate() - days);
  return db
    .select({
      date: dailyActivity.activityDate,
      attempted: dailyActivity.problemsAttempted,
      solved: dailyActivity.problemsSolved,
      seconds: dailyActivity.totalSeconds,
    })
    .from(dailyActivity)
    .where(
      and(
        eq(dailyActivity.userId, userId),
        gte(dailyActivity.activityDate, since.toISOString().slice(0, 10)),
      ),
    );
}

export async function getStreak(userId: string) {
  const rows = await db
    .select({ d: dailyActivity.activityDate })
    .from(dailyActivity)
    .where(and(eq(dailyActivity.userId, userId), sql`${dailyActivity.problemsSolved} > 0`))
    .orderBy(desc(dailyActivity.activityDate));

  if (rows.length === 0) return 0;
  const dates = new Set(rows.map((r) => r.d));
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  let streak = 0;
  const cur = new Date(today);
  // Allow streak to start either today or yesterday
  if (!dates.has(cur.toISOString().slice(0, 10))) {
    cur.setDate(cur.getDate() - 1);
    if (!dates.has(cur.toISOString().slice(0, 10))) return 0;
  }
  while (dates.has(cur.toISOString().slice(0, 10))) {
    streak++;
    cur.setDate(cur.getDate() - 1);
  }
  return streak;
}

export async function getPatternCoverage(userId: string) {
  const rows = await db
    .select({
      patternId: patterns.id,
      slug: patterns.slug,
      name: patterns.name,
      colorHex: patterns.colorHex,
      total: sql<number>`count(distinct ${problems.id})::int`,
      solved: sql<number>`count(distinct ${problems.id}) filter (where ${attempts.status} = 'solved')::int`,
    })
    .from(patterns)
    .leftJoin(problems, eq(problems.primaryPatternId, patterns.id))
    .leftJoin(
      attempts,
      and(eq(attempts.problemId, problems.id), eq(attempts.userId, userId)),
    )
    .groupBy(patterns.id)
    .orderBy(patterns.displayOrder);

  return rows;
}

export async function getOverallStats(userId: string) {
  const [row] = await db
    .select({
      attempts: sql<number>`count(*)::int`,
      solved: sql<number>`count(*) filter (where ${attempts.status} = 'solved')::int`,
      totalSeconds: sql<number>`coalesce(sum(${attempts.durationSec}), 0)::int`,
      uniqueSolved: sql<number>`count(distinct ${attempts.problemId}) filter (where ${attempts.status} = 'solved')::int`,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId));

  return row;
}
