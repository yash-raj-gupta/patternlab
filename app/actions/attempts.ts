"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { attempts, dailyActivity, profiles } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { requireUserId } from "@/lib/auth";
import {
  countUserAttemptsForProblem,
  getInProgressAttempt,
} from "@/db/queries/attempts";
import { todayISO } from "@/lib/format";
import { userMutationLimiter, RateLimitError } from "@/lib/ratelimit";

// ─── Validation ──────────────────────────────────

const Uuid = z.string().uuid();

const FinishInputSchema = z.object({
  attemptId: Uuid,
  status: z.enum(["solved", "gave_up", "abandoned"]),
  language: z
    .enum(["python", "cpp", "java", "javascript", "typescript", "go", "rust", "other", ""])
    .optional(),
  notesMd: z.string().max(50_000).optional(),
  codeSnapshot: z.string().max(100_000).optional(),
  confidence: z.number().int().min(1).max(5).optional(),
  usedHints: z.boolean().optional(),
  lookedUpSolution: z.boolean().optional(),
});

async function gate(userId: string) {
  const rl = await userMutationLimiter.check(userId);
  if (!rl.ok) throw new RateLimitError(rl.resetMs);
}

// ─── Actions ─────────────────────────────────────

export async function startAttempt(rawProblemId: unknown) {
  const userId = await requireUserId();
  await gate(userId);
  const problemId = Uuid.parse(rawProblemId);

  const existing = await getInProgressAttempt(userId, problemId);
  if (existing) {
    redirect(`/attempts/${existing.id}`);
  }

  const prior = await countUserAttemptsForProblem(userId, problemId);
  const attemptNumber = prior + 1;

  const [row] = await db
    .insert(attempts)
    .values({
      userId,
      problemId,
      attemptNumber,
      status: "in_progress",
    })
    .returning({ id: attempts.id });

  redirect(`/attempts/${row.id}`);
}

export async function finishAttempt(raw: unknown) {
  const userId = await requireUserId();
  await gate(userId);
  const input = FinishInputSchema.parse(raw);

  const [updated] = await db
    .update(attempts)
    .set({
      status: input.status,
      finishedAt: new Date(),
      language: input.language && input.language.length > 0 ? input.language : null,
      notesMd: input.notesMd || null,
      codeSnapshot: input.codeSnapshot || null,
      confidence: input.confidence ?? null,
      usedHints: input.usedHints ?? false,
      lookedUpSolution: input.lookedUpSolution ?? false,
      updatedAt: new Date(),
    })
    .where(and(eq(attempts.id, input.attemptId), eq(attempts.userId, userId)))
    .returning();

  if (!updated) throw new Error("attempt not found or not owned by user");

  // Update daily activity
  const profile = await db
    .select({ tz: profiles.timezone })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  const tz = profile[0]?.tz ?? "UTC";
  const day = todayISO(tz);
  const duration = updated.durationSec ?? 0;
  const isSolved = updated.status === "solved";

  await db
    .insert(dailyActivity)
    .values({
      userId,
      activityDate: day,
      problemsAttempted: 1,
      problemsSolved: isSolved ? 1 : 0,
      totalSeconds: duration,
    })
    .onConflictDoUpdate({
      target: [dailyActivity.userId, dailyActivity.activityDate],
      set: {
        problemsAttempted: sql`${dailyActivity.problemsAttempted} + 1`,
        problemsSolved: isSolved
          ? sql`${dailyActivity.problemsSolved} + 1`
          : dailyActivity.problemsSolved,
        totalSeconds: sql`${dailyActivity.totalSeconds} + ${duration}`,
      },
    });

  revalidatePath("/dashboard");
  revalidatePath("/problems");
  revalidatePath(`/attempts/${input.attemptId}`);
  revalidatePath("/u/[username]", "page");
  return { ok: true };
}

export async function updateAttempt(raw: unknown) {
  const userId = await requireUserId();
  await gate(userId);
  const input = FinishInputSchema.parse(raw);
  await db
    .update(attempts)
    .set({
      status: input.status,
      language: input.language && input.language.length > 0 ? input.language : null,
      notesMd: input.notesMd || null,
      codeSnapshot: input.codeSnapshot || null,
      confidence: input.confidence ?? null,
      usedHints: input.usedHints ?? false,
      lookedUpSolution: input.lookedUpSolution ?? false,
      updatedAt: new Date(),
    })
    .where(and(eq(attempts.id, input.attemptId), eq(attempts.userId, userId)));

  revalidatePath(`/attempts/${input.attemptId}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
