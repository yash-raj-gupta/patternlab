import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ensureProfile } from "@/db/queries/profiles";
import { slugify } from "./utils";

/**
 * Returns the current user's Clerk id, redirecting to sign-in if absent.
 * Use in server components and server actions in the (authed) group.
 */
export async function requireUserId() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  return userId;
}

/**
 * Bootstraps a profile row for the signed-in user if it doesn't exist yet.
 * Returns the profile.
 */
export async function bootstrapProfile() {
  const userId = await requireUserId();
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const fallbackName =
    user.firstName ??
    user.username ??
    user.emailAddresses[0]?.emailAddress.split("@")[0] ??
    "there";

  const fallbackSlug =
    user.username ??
    `${slugify(fallbackName)}-${userId.slice(-6)}`;

  return ensureProfile({
    userId,
    username: fallbackSlug,
    displayName: fallbackName,
    avatarUrl: user.imageUrl ?? null,
    isPublic: true,
  });
}
