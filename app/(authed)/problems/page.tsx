import Link from "next/link";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { DifficultyBadge, PatternBadge, StatusBadge } from "@/components/badges";
import { Breadcrumb } from "@/components/breadcrumb";
import { listPatterns } from "@/db/queries/patterns";
import { listProblems } from "@/db/queries/problems";
import { db } from "@/db/client";
import { attempts } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import { requireUserId } from "@/lib/auth";

type SearchParams = Promise<{
  pattern?: string;
  difficulty?: "easy" | "medium" | "hard";
  status?: "todo" | "in_progress" | "solved";
  collection?: string;
}>;

export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const userId = await requireUserId();
  const params = await searchParams;

  const [patterns, problems] = await Promise.all([
    listPatterns(),
    listProblems({
      patternSlug: params.pattern,
      difficulty: params.difficulty,
      collectionSlug: params.collection ?? "neetcode-150",
    }),
  ]);

  const userStatus = await db
    .select({
      problemId: attempts.problemId,
      status: sql<string>`max(case when ${attempts.status} = 'solved' then 'solved' when ${attempts.status} = 'in_progress' then 'in_progress' else ${attempts.status}::text end)`,
    })
    .from(attempts)
    .where(eq(attempts.userId, userId))
    .groupBy(attempts.problemId)
    .orderBy(desc(sql`max(${attempts.startedAt})`));

  const statusMap = new Map(userStatus.map((u) => [u.problemId, u.status]));

  let filtered = problems;
  if (params.status === "todo") {
    filtered = filtered.filter((p) => !statusMap.has(p.id));
  } else if (params.status === "in_progress") {
    filtered = filtered.filter((p) => statusMap.get(p.id) === "in_progress");
  } else if (params.status === "solved") {
    filtered = filtered.filter((p) => statusMap.get(p.id) === "solved");
  }

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "problems" }]} />

      <header>
        <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
          <span className="text-[var(--color-accent-green)]">$</span> ls problems/
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
          // curated from neetcode-150 schedule
        </p>
      </header>

      <GlassCard className="!p-0">
        <PanelHeader title="filters.config" />
        <div className="space-y-3 px-5 py-4">
          <FilterGroup label="pattern">
            <FilterChip href={hrefWith(params, { pattern: undefined })} active={!params.pattern}>
              all
            </FilterChip>
            {patterns.map((p) => (
              <FilterChip
                key={p.slug}
                href={hrefWith(params, { pattern: p.slug })}
                active={params.pattern === p.slug}
              >
                {p.slug}
              </FilterChip>
            ))}
          </FilterGroup>
          <FilterGroup label="difficulty">
            <FilterChip href={hrefWith(params, { difficulty: undefined })} active={!params.difficulty}>
              any
            </FilterChip>
            {(["easy", "medium", "hard"] as const).map((d) => (
              <FilterChip
                key={d}
                href={hrefWith(params, { difficulty: d })}
                active={params.difficulty === d}
              >
                {d}
              </FilterChip>
            ))}
          </FilterGroup>
          <FilterGroup label="status">
            <FilterChip href={hrefWith(params, { status: undefined })} active={!params.status}>
              any
            </FilterChip>
            {(["todo", "in_progress", "solved"] as const).map((s) => (
              <FilterChip
                key={s}
                href={hrefWith(params, { status: s })}
                active={params.status === s}
              >
                {s}
              </FilterChip>
            ))}
          </FilterGroup>
        </div>
      </GlassCard>

      <p className="font-mono text-xs text-[var(--color-fg-muted)]">
        // showing {filtered.length} of {problems.length} problems
      </p>

      <GlassCard className="!p-0 overflow-hidden">
        {/* Header row */}
        <div className="hidden items-center gap-4 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-2 font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)] sm:flex">
          <span className="w-6 text-center">#</span>
          <span className="flex-1">title</span>
          <span className="w-32">pattern</span>
          <span className="w-16">diff</span>
          <span className="w-24 text-right">status</span>
        </div>
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {filtered.map((p, i) => {
            const st = statusMap.get(p.id);
            return (
              <li key={p.id}>
                <Link
                  href={`/problems/${p.slug}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-2.5 transition-colors hover:bg-[var(--color-bg-active)]"
                >
                  <span className="w-6 text-center font-mono text-[11px] text-[var(--color-fg-subtle)]">
                    {String(i + 1).padStart(3, "0")}
                  </span>
                  <span className="min-w-0 flex-1 font-mono text-sm text-[var(--color-fg)]">
                    {p.title}
                  </span>
                  <span className="w-32 shrink-0">
                    <PatternBadge name={p.pattern.name} colorHex={p.pattern.colorHex} small />
                  </span>
                  <span className="w-16 shrink-0">
                    <DifficultyBadge difficulty={p.difficulty} />
                  </span>
                  <span className="w-24 shrink-0 text-right">
                    {st ? (
                      <StatusBadge
                        status={st as "solved" | "in_progress" | "gave_up" | "abandoned"}
                      />
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
                        ◯ todo
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </GlassCard>
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className="w-20 font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
        {label}:
      </span>
      <div className="flex flex-1 flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-sm border px-2 py-0.5 font-mono text-[11px] transition-colors ${
        active
          ? "border-[var(--color-accent-blue)] bg-[var(--color-accent-blue)]/15 text-[var(--color-accent-blue)]"
          : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-fg-subtle)] hover:text-[var(--color-fg)]"
      }`}
    >
      {children}
    </Link>
  );
}

function hrefWith(
  params: Awaited<SearchParams>,
  patch: Partial<Awaited<SearchParams>>,
): string {
  const next = { ...params, ...patch };
  const qs = Object.entries(next)
    .filter(([, v]) => v != null && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
  return qs ? `/problems?${qs}` : "/problems";
}
