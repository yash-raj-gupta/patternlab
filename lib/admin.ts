import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getProfileByUserId } from "@/db/queries/profiles";

/**
 * Admin = either a Clerk username matches ADMIN_USERNAMES, or the profile
 * username matches. Comma-separated env var.
 */
function getAdminUsernames(): string[] {
  return (process.env.ADMIN_USERNAMES ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export async function isAdmin(): Promise<boolean> {
  const { userId } = await auth();
  if (!userId) return false;

  const admins = getAdminUsernames();
  if (admins.length === 0) return false;

  // Check Clerk username first (cheapest), then DB profile username.
  try {
    const user = await currentUser();
    const clerkUsername = (user?.username ?? "").toLowerCase();
    if (clerkUsername && admins.includes(clerkUsername)) return true;

    const profile = await getProfileByUserId(userId);
    const profileUsername = (profile?.username ?? "").toLowerCase();
    if (profileUsername && admins.includes(profileUsername)) return true;
  } catch {
    // Auth/DB error → fail closed
    return false;
  }

  return false;
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/");
}
