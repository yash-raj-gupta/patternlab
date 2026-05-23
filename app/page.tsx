import Link from "next/link";
import { GlassCard } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import { TerminalBlock, TerminalLine } from "@/components/terminal-block";
import { Kbd } from "@/components/badges";

const features = [
  {
    id: "01",
    title: "pattern_first",
    body: "Sliding window, two pointers, monotonic stack — track coverage by pattern, not by raw problem count.",
  },
  {
    id: "02",
    title: "track_attempts",
    body: "Time, language, notes, code snapshot. Every session in one place. Re-attempt with one click.",
  },
  {
    id: "03",
    title: "public_progress",
    body: "Share /u/<username> with referrers. Heatmap, streak, pattern coverage — proof you've shipped the work.",
  },
  {
    id: "04",
    title: "long_haul",
    body: "Spaced repetition, weekly schedules, integrated walkthroughs. Built for the 12-month interview prep arc.",
  },
];

const steps = [
  { id: "01", cmd: "pl pick <problem>", desc: "Curated lists like Neetcode 150. Filter by pattern or week." },
  { id: "02", cmd: "pl start", desc: "Timer runs. Solve on LeetCode in another tab. Come back, paste your code." },
  { id: "03", cmd: "pl review", desc: "Heatmap, streak, pattern coverage. Re-attempt after 3 days. Compound." },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      {/* Hero */}
      <section className="mb-16 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-accent-green)]">
            // dsa · system_design · behavioral
          </p>
          <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight text-[var(--color-fg)] sm:text-5xl">
            Practice{" "}
            <span className="font-mono text-[var(--color-accent-cyan)]">
              patterns
            </span>
            ,
            <br />
            not problems.
          </h1>
          <p className="mb-7 max-w-xl text-[var(--color-fg-muted)]">
            Most interview problems are just twenty patterns wearing different
            costumes. Track every attempt, see your pattern coverage, ship a
            public proof of work.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/sign-up">
              <GlassButton variant="primary" size="lg">
                start_practicing →
              </GlassButton>
            </Link>
            <Link href="/patterns">
              <GlassButton size="lg">browse_patterns</GlassButton>
            </Link>
            <span className="ml-2 hidden items-center gap-1.5 font-mono text-xs text-[var(--color-fg-muted)] sm:inline-flex">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
              <span>to search</span>
            </span>
          </div>
        </div>

        <TerminalBlock title="~/patternlab — bash">
          <TerminalLine>patternlab init</TerminalLine>
          <TerminalLine output>setting up pattern-first practice…</TerminalLine>
          <TerminalLine output>
            <span className="text-[var(--color-accent-green)]">✓</span> 16
            patterns loaded
          </TerminalLine>
          <TerminalLine output>
            <span className="text-[var(--color-accent-green)]">✓</span> 129
            problems indexed
          </TerminalLine>
          <TerminalLine output>
            <span className="text-[var(--color-accent-green)]">✓</span>{" "}
            neetcode-150 wired (12 weeks)
          </TerminalLine>
          <TerminalLine output>ready.</TerminalLine>
          <TerminalLine>
            pl start two-sum{" "}
            <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-[var(--color-fg)] align-middle" />
          </TerminalLine>
        </TerminalBlock>
      </section>

      {/* Features */}
      <section className="mb-16">
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          // features
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {features.map((f) => (
            <li key={f.id}>
              <GlassCard hover className="!p-4">
                <div className="mb-2 flex items-center gap-3 font-mono text-xs">
                  <span className="text-[var(--color-fg-subtle)]">[{f.id}]</span>
                  <span className="text-[var(--color-accent-cyan)]">
                    {f.title}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-fg-muted)]">{f.body}</p>
              </GlassCard>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section className="mb-16">
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-fg-muted)]">
          // how_it_works
        </p>
        <GlassCard className="!p-0">
          <ul className="divide-y divide-[var(--color-border)]">
            {steps.map((s) => (
              <li key={s.id} className="flex items-start gap-4 px-5 py-4">
                <span className="mt-0.5 font-mono text-xs text-[var(--color-fg-subtle)]">
                  {s.id}
                </span>
                <div className="min-w-0 flex-1">
                  <code className="block font-mono text-sm text-[var(--color-accent-green)]">
                    $ {s.cmd}
                  </code>
                  <p className="mt-1 text-sm text-[var(--color-fg-muted)]">
                    {s.desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </GlassCard>
      </section>

      <footer className="border-t border-[var(--color-border)] pt-6 font-mono text-xs text-[var(--color-fg-subtle)]">
        // built_with: next.js · clerk · supabase · drizzle
      </footer>
    </div>
  );
}
