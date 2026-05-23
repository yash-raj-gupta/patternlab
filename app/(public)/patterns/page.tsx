import Link from "next/link";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Breadcrumb } from "@/components/breadcrumb";
import { listPatterns } from "@/db/queries/patterns";
import { db } from "@/db/client";
import { problems } from "@/db/schema";
import { sql } from "drizzle-orm";

export default async function PatternsPage() {
  const patterns = await listPatterns();
  const counts = await db
    .select({
      patternId: problems.primaryPatternId,
      n: sql<number>`count(*)::int`,
    })
    .from(problems)
    .groupBy(problems.primaryPatternId);
  const countMap = new Map(counts.map((c) => [c.patternId, c.n]));

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "patterns" }]} />

      <header>
        <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
          <span className="text-[var(--color-accent-green)]">$</span> ls patterns/
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
          // every interview problem is one of ~20 patterns wearing a costume
        </p>
      </header>

      <GlassCard className="!p-0 overflow-hidden">
        <PanelHeader
          title="patterns/"
          meta={`${patterns.length} entries`}
        />
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {patterns.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/patterns/${p.slug}`}
                className="grid gap-2 px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)] sm:grid-cols-[180px_1fr_80px] sm:items-baseline sm:gap-4"
              >
                <code className="font-mono text-sm" style={{ color: p.colorHex ?? "var(--color-fg)" }}>
                  {p.slug}.md
                </code>
                <p className="text-xs text-[var(--color-fg-muted)]">{p.shortDesc}</p>
                <span className="text-right font-mono text-[11px] text-[var(--color-fg-subtle)]">
                  {countMap.get(p.id) ?? 0} problems
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
