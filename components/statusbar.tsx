import { auth, currentUser } from "@clerk/nextjs/server";
import { getProfileByUserId } from "@/db/queries/profiles";
import { getStreak } from "@/db/queries/dashboard";

export async function Statusbar() {
  let userId: string | null = null;
  let username: string | null = null;
  let streak = 0;

  // Wrap everything — Clerk or Supabase may be unconfigured locally
  try {
    const a = await auth();
    userId = a.userId;
    if (userId) {
      const [profile, user] = await Promise.all([
        getProfileByUserId(userId),
        currentUser(),
      ]);
      username = profile?.username ?? user?.username ?? null;
      streak = await getStreak(userId);
    }
  } catch {
    // env/DB not ready yet — fall through to anonymous bar
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex h-6 items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 font-mono text-[11px] text-[var(--color-fg-muted)]">
      <div className="flex items-center gap-3">
        <span className="text-[var(--color-accent-green)]">●</span>
        <span>main</span>
        {username && (
          <>
            <span className="text-[var(--color-fg-subtle)]">·</span>
            <span>{username}</span>
          </>
        )}
      </div>
      <div className="flex items-center gap-3">
        {userId && (
          <>
            <span>
              <span className="text-[var(--color-fg-subtle)]">streak </span>
              <span className="text-[var(--color-accent-green)]">↑{streak}d</span>
            </span>
            <span className="text-[var(--color-fg-subtle)]">·</span>
          </>
        )}
        <span>UTF-8</span>
        <span className="text-[var(--color-fg-subtle)]">·</span>
        <span>typescript</span>
      </div>
    </div>
  );
}
