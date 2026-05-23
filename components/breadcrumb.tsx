import Link from "next/link";

type Crumb = {
  label: string;
  href?: string;
};

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="flex items-center gap-1 font-mono text-xs text-[var(--color-fg-muted)]">
      <Link
        href="/dashboard"
        className="hover:text-[var(--color-fg)]"
        aria-label="home"
      >
        ~
      </Link>
      {items.map((c, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="text-[var(--color-fg-subtle)]">/</span>
          {c.href && i < items.length - 1 ? (
            <Link href={c.href} className="hover:text-[var(--color-fg)]">
              {c.label}
            </Link>
          ) : (
            <span className="text-[var(--color-fg)]">{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
