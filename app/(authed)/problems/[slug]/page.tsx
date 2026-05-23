import Link from "next/link";
import { notFound } from "next/navigation";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { DifficultyBadge, PatternBadge, StatusBadge } from "@/components/badges";
import { Markdown } from "@/lib/markdown";
import { Breadcrumb } from "@/components/breadcrumb";
import { getProblemBySlug } from "@/db/queries/problems";
import { getAttemptsForProblem } from "@/db/queries/attempts";
import { startAttempt } from "@/app/actions/attempts";
import { requireUserId } from "@/lib/auth";
import { formatDuration, formatRelativeDate } from "@/lib/format";

export default async function ProblemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const userId = await requireUserId();

  const problem = await getProblemBySlug(slug);
  if (!problem) notFound();

  const past = await getAttemptsForProblem(userId, problem.id);
  const inProgress = past.find((a) => a.status === "in_progress");

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "problems", href: "/problems" },
          { label: slug },
        ]}
      />

      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
          {problem.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <PatternBadge name={problem.pattern.name} colorHex={problem.pattern.colorHex} />
          <DifficultyBadge difficulty={problem.difficulty} />
          {problem.estimatedMinutes && (
            <span className="rounded-sm border border-[var(--color-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-fg-muted)]">
              ~{problem.estimatedMinutes}m
            </span>
          )}
        </div>
      </header>

      {/* Meta + start */}
      <GlassCard className="!p-0">
        <PanelHeader title="problem.meta" />
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="font-mono text-sm">
            <p className="text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
              source
            </p>
            <a
              href={problem.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent-blue)] hover:underline"
            >
              {problem.externalUrl} ↗
            </a>
          </div>
          {inProgress ? (
            <Link href={`/attempts/${inProgress.id}`}>
              <GlassButton variant="primary" size="lg">
                resume_attempt →
              </GlassButton>
            </Link>
          ) : (
            <form
              action={async () => {
                "use server";
                await startAttempt(problem.id);
              }}
            >
              <GlassButton type="submit" variant="primary" size="lg">
                start_new_attempt →
              </GlassButton>
            </form>
          )}
        </div>
      </GlassCard>

      {/* Editorial */}
      {problem.editorialMd && (
        <GlassCard className="!p-0">
          <PanelHeader title="editorial.md" />
          <div className="px-5 py-4 prose">
            <Markdown>{problem.editorialMd}</Markdown>
          </div>
        </GlassCard>
      )}

      {/* Attempts log */}
      <GlassCard className="!p-0">
        <PanelHeader title="attempts.log" meta={`${past.length} entries`} />
        {past.length === 0 ? (
          <p className="px-5 py-6 font-mono text-xs text-[var(--color-fg-muted)]">
            // no attempts yet · click start to begin
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-border-subtle)]">
            {past.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/attempts/${a.id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[var(--color-fg-subtle)]">
                        #{String(a.attemptNumber).padStart(2, "0")}
                      </span>
                      <StatusBadge status={a.status} />
                      {a.language && (
                        <span className="rounded-sm border border-[var(--color-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-fg-muted)]">
                          {a.language}
                        </span>
                      )}
                    </div>
                    {a.notesMd && (
                      <p className="mt-1 line-clamp-1 font-mono text-xs text-[var(--color-fg-muted)]">
                        {a.notesMd}
                      </p>
                    )}
                  </div>
                  <div className="text-right font-mono text-[11px] text-[var(--color-fg-muted)]">
                    <div className="tabular-nums">{formatDuration(a.durationSec)}</div>
                    <div className="text-[var(--color-fg-subtle)]">
                      {formatRelativeDate(a.startedAt)}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
