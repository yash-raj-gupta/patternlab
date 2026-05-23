import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { GlassButton } from "./glass-button";
import { isAdmin } from "@/lib/admin";

export async function Nav() {
  let admin = false;
  try {
    admin = await isAdmin();
  } catch {
    admin = false;
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-mono">
            <span className="text-[var(--color-accent-green)]">▸</span>
            <span className="font-semibold tracking-tight text-[var(--color-fg)]">
              patternlab
            </span>
            <span className="text-[var(--color-fg-subtle)]">v0.1</span>
          </Link>
          <div className="hidden items-center gap-1 font-mono text-[13px] sm:flex">
            <NavLink href="/notes">notes</NavLink>
            <SignedIn>
              <NavLink href="/dashboard">~</NavLink>
              <NavLink href="/problems">problems</NavLink>
              <NavLink href="/patterns">patterns</NavLink>
              {admin && (
                <NavLink href="/admin" accent="red">
                  admin
                </NavLink>
              )}
            </SignedIn>
            <SignedOut>
              <NavLink href="/patterns">patterns</NavLink>
            </SignedOut>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-7 w-7 rounded-sm",
                },
              }}
            />
          </SignedIn>
          <SignedOut>
            <Link href="/sign-in">
              <GlassButton variant="ghost" size="sm">
                sign_in
              </GlassButton>
            </Link>
            <Link href="/sign-up">
              <GlassButton variant="primary" size="sm">
                sign_up →
              </GlassButton>
            </Link>
          </SignedOut>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  children,
  accent,
}: {
  href: string;
  children: React.ReactNode;
  accent?: "red";
}) {
  const accentClass =
    accent === "red"
      ? "text-[var(--color-accent-red)] hover:bg-[var(--color-accent-red)]/10"
      : "text-[var(--color-fg-muted)] hover:bg-[var(--color-bg-active)] hover:text-[var(--color-fg)]";
  return (
    <Link
      href={href}
      className={`rounded px-2 py-1 transition-colors ${accentClass}`}
    >
      {children}
    </Link>
  );
}
