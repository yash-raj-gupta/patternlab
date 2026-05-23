"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUserId } from "@/lib/auth";
import { updateProfile } from "@/db/queries/profiles";
import { userMutationLimiter, RateLimitError } from "@/lib/ratelimit";

const ProfileInputSchema = z.object({
  username: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-_]+$/i, "username may only contain letters, digits, hyphens, underscores")
    .optional(),
  displayName: z.string().min(1).max(80).optional(),
  bio: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
  targetRole: z.string().max(100).optional(),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
    .nullable()
    .optional(),
  timezone: z.string().max(60).optional(),
});

export async function updateMyProfile(raw: unknown) {
  const userId = await requireUserId();
  const rl = await userMutationLimiter.check(userId);
  if (!rl.ok) throw new RateLimitError(rl.resetMs);

  const input = ProfileInputSchema.parse(raw);
  await updateProfile(userId, {
    username: input.username,
    displayName: input.displayName,
    bio: input.bio,
    isPublic: input.isPublic,
    targetRole: input.targetRole,
    targetDate: input.targetDate ?? null,
    timezone: input.timezone,
  });
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { ok: true };
}
