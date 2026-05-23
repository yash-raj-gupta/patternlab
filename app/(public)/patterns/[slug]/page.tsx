import Link from "next/link";
import { notFound } from "next/navigation";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { DifficultyBadge } from "@/components/badges";
import { Markdown } from "@/lib/markdown";
import { Breadcrumb } from "@/components/breadcrumb";
import { getPatternBySlug } from "@/db/queries/patterns";
import { listProblems } from "@/db/queries/problems";

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pattern = await getPatternBySlug(slug);
  if (!pattern) notFound();

  const problems = await listProblems({ patternSlug: slug });

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: "patterns", href: "/patterns" },
          { label: `${slug}.md` },
        ]}
      />

      <header>
        <h1
          className="font-mono text-2xl font-bold tracking-tight"
          style={{ color: pattern.colorHex ?? "var(--color-fg)" }}
        >
          {pattern.name}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--color-fg-muted)]">
          {pattern.shortDesc}
        </p>
      </header>

      {pattern.longDescMd && (
        <GlassCard className="!p-0">
          <PanelHeader title={`${slug}.md`} meta="readme" />
          <div className="prose px-5 py-5">
            <Markdown>{pattern.longDescMd}</Markdown>
          </div>
        </GlassCard>
      )}

      <GlassCard className="!p-0">
        <PanelHeader title="problems/" meta={`${problems.length} entries`} />
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {problems.map((p) => (
            <li key={p.id}>
              <Link
                href={`/problems/${p.slug}`}
                className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)]"
              >
                <span className="font-mono text-sm text-[var(--color-fg)]">
                  {p.title}
                </span>
                <DifficultyBadge difficulty={p.difficulty} />
              </Link>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
