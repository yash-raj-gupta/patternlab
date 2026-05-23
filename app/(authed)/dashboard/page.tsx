import Link from "next/link";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { DifficultyBadge, PatternBadge, StatusBadge } from "@/components/badges";
import { Heatmap } from "@/components/heatmap";
import { Breadcrumb } from "@/components/breadcrumb";
import { requireUserId } from "@/lib/auth";
import { getRecentAttempts } from "@/db/queries/attempts";
import {
  getHeatmap,
  getOverallStats,
  getPatternCoverage,
  getStreak,
} from "@/db/queries/dashboard";
import { getProfileByUserId } from "@/db/queries/profiles";
import { formatDuration, formatRelativeDate } from "@/lib/format";

export default async function DashboardPage() {
  const userId = await requireUserId();

  const [profile, stats, streak, heatmap, coverage, recent] = await Promise.all([
    getProfileByUserId(userId),
    getOverallStats(userId),
    getStreak(userId),
    getHeatmap(userId),
    getPatternCoverage(userId),
    getRecentAttempts(userId, 10),
  ]);

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "dashboard" }]} />

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
            <span className="text-[var(--color-accent-green)]">$</span>{" "}
            {profile?.username ?? "there"}
            <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-[var(--color-fg)] align-middle" />
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
            // {profile?.targetRole ? `targeting ${profile.targetRole}` : "ready to practice"}
          </p>
        </div>
        <Link href="/problems">
          <GlassButton variant="primary">practice_now →</GlassButton>
        </Link>
      </header>

      {/* Stats row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="streak" value={`${streak}d`} accent="green" />
        <Stat label="solved" value={String(stats?.uniqueSolved ?? 0)} accent="cyan" />
        <Stat label="attempts" value={String(stats?.attempts ?? 0)} accent="purple" />
        <Stat
          label="time_invested"
          value={formatDuration(stats?.totalSeconds ?? 0)}
          accent="yellow"
        />
      </div>

      {/* Heatmap */}
      <GlassCard className="!p-0">
        <PanelHeader title="activity.svg" meta="last 365 days" />
        <div className="px-5 pb-5">
          <Heatmap
            data={heatmap.map((c) => ({
              date:
                typeof c.date === "string"
                  ? c.date
                  : (c.date as Date).toISOString().slice(0, 10),
              attempted: c.attempted,
              solved: c.solved,
              seconds: c.seconds,
            }))}
          />
        </div>
      </GlassCard>

      {/* Two-pane lower section */}
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <GlassCard className="!p-0">
          <PanelHeader title="pattern_coverage.json" meta={`${coverage.length} patterns`} />
          <ul className="divide-y divide-[var(--color-border-subtle)]">
            {coverage.map((c) => {
              const pct = c.total > 0 ? Math.round((c.solved / c.total) * 100) : 0;
              return (
                <li key={c.slug}>
                  <Link
                    href={`/patterns/${c.slug}`}
                    className="block px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)]"
                  >
                    <div className="mb-1.5 flex items-baseline justify-between gap-3 font-mono text-xs">
                      <span className="truncate text-[var(--color-fg)]">{c.name}</span>
                      <span className="shrink-0 tabular-nums text-[var(--color-fg-muted)]">
                        {String(c.solved).padStart(2, "0")}/{String(c.total).padStart(2, "0")}{" "}
                        <span className="text-[var(--color-fg-subtle)]">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-[var(--color-bg)]">
                      <div
                        className="h-full bg-[var(--color-accent-green)]"
                        style={{ width: `${pct}%`, opacity: pct > 0 ? 1 : 0 }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </GlassCard>

        <GlassCard className="!p-0">
          <PanelHeader title="recent_attempts.log" meta={`${recent.length} entries`} />
          {recent.length === 0 ? (
            <div className="px-5 py-6 font-mono text-xs text-[var(--color-fg-muted)]">
              <p>// no attempts yet</p>
              <Link
                href="/problems"
                className="mt-2 inline-block text-[var(--color-accent-blue)] hover:underline"
              >
                → pick a problem
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border-subtle)]">
              {recent.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/attempts/${a.id}`}
                    className="block px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-sm text-[var(--color-fg)]">
                          {a.problem.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <PatternBadge name={a.problem.pattern.name} small />
                          <DifficultyBadge difficulty={a.problem.difficulty} />
                          <StatusBadge status={a.status} />
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono text-[11px] text-[var(--color-fg-muted)]">
                        <div>{formatDuration(a.durationSec)}</div>
                        <div className="text-[var(--color-fg-subtle)]">
                          {formatRelativeDate(a.startedAt)}
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>

      {profile?.username && (
        <GlassCard className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-[var(--color-fg-muted)]">
              // public_profile
            </p>
            <code className="mt-1 block font-mono text-sm text-[var(--color-accent-blue)]">
              /u/{profile.username}
            </code>
          </div>
          <Link href={`/u/${profile.username}`}>
            <GlassButton>view →</GlassButton>
          </Link>
        </GlassCard>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: "cyan" | "green" | "purple" | "yellow";
}) {
  const colors: Record<typeof accent, string> = {
    cyan: "var(--color-accent-cyan)",
    green: "var(--color-accent-green)",
    purple: "var(--color-accent-purple)",
    yellow: "var(--color-accent-yellow)",
  } as const;
  return (
    <GlassCard className="!p-4">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
        // {label}
      </p>
      <p
        className="mt-1.5 font-mono text-3xl font-bold tabular-nums"
        style={{ color: colors[accent] }}
      >
        {value}
      </p>
    </GlassCard>
  );
}
