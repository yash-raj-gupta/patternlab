import { notFound } from "next/navigation";
import Image from "next/image";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Heatmap } from "@/components/heatmap";
import { Breadcrumb } from "@/components/breadcrumb";
import { getProfileByUsername } from "@/db/queries/profiles";
import {
  getHeatmap,
  getOverallStats,
  getPatternCoverage,
  getStreak,
} from "@/db/queries/dashboard";
import { formatDuration } from "@/lib/format";

export default async function PublicProfile({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile || !profile.isPublic) notFound();

  const [stats, streak, heatmap, coverage] = await Promise.all([
    getOverallStats(profile.userId),
    getStreak(profile.userId),
    getHeatmap(profile.userId),
    getPatternCoverage(profile.userId),
  ]);

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "u", href: "/" }, { label: username }]} />

      {/* README-style header */}
      <GlassCard className="!p-0">
        <PanelHeader title={`${username}/profile.md`} meta="readme" />
        <div className="flex flex-wrap items-start gap-5 px-5 py-5">
          {profile.avatarUrl && (
            <Image
              src={profile.avatarUrl}
              alt={profile.displayName}
              width={72}
              height={72}
              className="h-[72px] w-[72px] rounded-md border border-[var(--color-border)] object-cover"
              unoptimized
            />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-[var(--color-fg)]">
              # {profile.displayName}
            </h1>
            <p className="mt-1 font-mono text-sm text-[var(--color-accent-blue)]">
              @{profile.username}
            </p>
            {profile.targetRole && (
              <p className="mt-2 font-mono text-xs text-[var(--color-fg-muted)]">
                <span className="text-[var(--color-fg-subtle)]">target:</span>{" "}
                {profile.targetRole}
                {profile.targetDate &&
                  ` · ${new Date(profile.targetDate).toLocaleDateString()}`}
              </p>
            )}
            {profile.bio && (
              <p className="mt-3 max-w-2xl text-sm text-[var(--color-fg)]">
                {profile.bio}
              </p>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Stats */}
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

      {/* Pattern coverage */}
      <GlassCard className="!p-0">
        <PanelHeader title="pattern_coverage.json" />
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {coverage.map((c) => {
            const pct = c.total > 0 ? Math.round((c.solved / c.total) * 100) : 0;
            return (
              <li key={c.slug} className="px-5 py-3">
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
              </li>
            );
          })}
        </ul>
      </GlassCard>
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
