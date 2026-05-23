import { db } from "@/db/client";
import { attempts, problems, patterns } from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";

export async function getAttemptById(id: string) {
  const rows = await db
    .select({
      attempt: attempts,
      problem: problems,
      pattern: patterns,
    })
    .from(attempts)
    .innerJoin(problems, eq(problems.id, attempts.problemId))
    .innerJoin(patterns, eq(patterns.id, problems.primaryPatternId))
    .where(eq(attempts.id, id))
    .limit(1);

  if (!rows[0]) return null;
  return { ...rows[0].attempt, problem: { ...rows[0].problem, pattern: rows[0].pattern } };
}

export async function getAttemptsForProblem(userId: string, problemId: string) {
  return db
    .select()
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.problemId, problemId)))
    .orderBy(desc(attempts.startedAt));
}

export async function getRecentAttempts(userId: string, limit = 20) {
  const rows = await db
    .select({
      attempt: attempts,
      problem: problems,
      pattern: patterns,
    })
    .from(attempts)
    .innerJoin(problems, eq(problems.id, attempts.problemId))
    .innerJoin(patterns, eq(patterns.id, problems.primaryPatternId))
    .where(eq(attempts.userId, userId))
    .orderBy(desc(attempts.startedAt))
    .limit(limit);

  return rows.map((r) => ({
    ...r.attempt,
    problem: { ...r.problem, pattern: r.pattern },
  }));
}

export async function getInProgressAttempt(userId: string, problemId: string) {
  const rows = await db
    .select()
    .from(attempts)
    .where(
      and(
        eq(attempts.userId, userId),
        eq(attempts.problemId, problemId),
        eq(attempts.status, "in_progress"),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function countUserAttemptsForProblem(userId: string, problemId: string) {
  const rows = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(attempts)
    .where(and(eq(attempts.userId, userId), eq(attempts.problemId, problemId)));
  return rows[0]?.c ?? 0;
}
