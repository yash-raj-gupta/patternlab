import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Timer } from "@/components/timer";
import { DifficultyBadge, PatternBadge, StatusBadge } from "@/components/badges";
import { Markdown } from "@/lib/markdown";
import { Breadcrumb } from "@/components/breadcrumb";
import { requireUserId } from "@/lib/auth";
import { getAttemptById } from "@/db/queries/attempts";
import { formatDuration, formatRelativeDate } from "@/lib/format";
import { AttemptForm } from "./form";

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await requireUserId();
  const attempt = await getAttemptById(id);
  if (!attempt) notFound();
  if (attempt.userId !== userId) redirect("/dashboard");

  const isLive = attempt.status === "in_progress";

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "problems", href: "/problems" },
          { label: attempt.problem.slug, href: `/problems/${attempt.problem.slug}` },
          { label: `#${attempt.attemptNumber}` },
        ]}
      />

      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-fg)]">
          {attempt.problem.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <PatternBadge
            name={attempt.problem.pattern.name}
            colorHex={attempt.problem.pattern.colorHex}
          />
          <DifficultyBadge difficulty={attempt.problem.difficulty} />
          <StatusBadge status={attempt.status} />
          <span className="rounded-sm border border-[var(--color-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-fg-muted)]">
            attempt #{String(attempt.attemptNumber).padStart(2, "0")}
          </span>
          <a
            href={attempt.problem.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto font-mono text-xs text-[var(--color-accent-blue)] hover:underline"
          >
            open on {attempt.problem.externalSource} ↗
          </a>
        </div>
      </header>

      {/* Timer pane (terminal-y) */}
      <GlassCard className="!p-0">
        <PanelHeader
          title={isLive ? "timer.running" : "timer.stopped"}
          meta={`started ${formatRelativeDate(attempt.startedAt)}`}
        />
        <div className="px-5 py-7">
          {isLive ? (
            <Timer startedAt={attempt.startedAt as unknown as string} />
          ) : (
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-[var(--color-fg-subtle)]">○</span>
              <span className="font-mono text-5xl font-bold tabular-nums text-[var(--color-fg)] sm:text-6xl">
                {formatDuration(attempt.durationSec)}
              </span>
              <span className="font-mono text-xs text-[var(--color-fg-subtle)]">
                final
              </span>
            </div>
          )}
        </div>
      </GlassCard>

      <AttemptForm
        attemptId={attempt.id}
        initial={{
          status:
            attempt.status === "in_progress"
              ? "solved"
              : (attempt.status as "solved" | "gave_up" | "abandoned"),
          language: attempt.language ?? "",
          notesMd: attempt.notesMd ?? "",
          codeSnapshot: attempt.codeSnapshot ?? "",
          confidence: attempt.confidence ?? 3,
          usedHints: attempt.usedHints ?? false,
          lookedUpSolution: attempt.lookedUpSolution ?? false,
        }}
        live={isLive}
      />

      {!isLive && attempt.notesMd && (
        <GlassCard className="!p-0">
          <PanelHeader title="notes.md (rendered)" />
          <div className="prose px-5 py-4">
            <Markdown>{attempt.notesMd}</Markdown>
          </div>
        </GlassCard>
      )}

      <p className="font-mono text-[11px] text-[var(--color-fg-subtle)]">
        // attempt_id: {attempt.id}
      </p>
      <Link
        href={`/problems/${attempt.problem.slug}`}
        className="font-mono text-xs text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
      >
        ← back to {attempt.problem.slug}
      </Link>
    </div>
  );
}
