import Link from "next/link";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { getCategoryCounts } from "@/db/queries/notes";
import { getCategoryMeta, listCategoryMetas } from "@/lib/note-categories";
import { siteUrl } from "@/lib/env";

export const metadata = {
  title: "Notes",
  description:
    "All your interview-prep notes — DSA patterns, system design, behavioral. Readable on phone, laptop, any device.",
  alternates: { canonical: `${siteUrl()}/notes` },
  openGraph: {
    title: "Notes — patternlab",
    description:
      "All your interview-prep notes — readable on any device. DSA, system design, behavioral.",
    url: `${siteUrl()}/notes`,
  },
};

export default async function NotesIndexPage() {
  const counts = await getCategoryCounts();
  const countMap = new Map(counts.map((c) => [c.category, c]));

  // merge known categories with any unknown ones from DB
  const known = listCategoryMetas();
  const unknown = counts
    .filter((c) => !known.find((k) => k.slug === c.category))
    .map((c) => getCategoryMeta(c.category));
  const all = [...known, ...unknown];

  const base = siteUrl();

  return (
    <div className="space-y-5">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "notes", item: `${base}/notes` },
          ],
        }}
      />
      <Breadcrumb items={[{ label: "notes" }]} />

      <header>
        <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
          <span className="text-[var(--color-accent-green)]">$</span> ls notes/
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
          // your interview-prep library — readable on any device
        </p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2">
        {all.map((cat) => {
          const stats = countMap.get(cat.slug);
          const total = stats?.total ?? 0;
          if (total === 0) return null;
          return (
            <li key={cat.slug}>
              <Link href={`/notes/${cat.slug}`}>
                <GlassCard hover className="h-full">
                  <div className="mb-2 flex items-center gap-3">
                    <span
                      className="font-mono text-2xl"
                      style={{ color: cat.color }}
                    >
                      {cat.glyph}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2
                        className="font-mono text-base font-semibold"
                        style={{ color: cat.color }}
                      >
                        {cat.slug}/
                      </h2>
                      <p className="font-mono text-[11px] text-[var(--color-fg-muted)]">
                        {cat.name}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--color-fg-subtle)]">
                      {total} {total === 1 ? "note" : "notes"}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-fg-muted)]">
                    {cat.description}
                  </p>
                </GlassCard>
              </Link>
            </li>
          );
        })}
      </ul>

      {all.every((c) => (countMap.get(c.slug)?.total ?? 0) === 0) && (
        <GlassCard>
          <PanelHeader title="empty.notice" />
          <div className="mt-4 px-1 font-mono text-sm text-[var(--color-fg-muted)]">
            <p>// no notes yet</p>
            <p className="mt-2">
              Run <code className="text-[var(--color-accent-orange)]">npm run seed</code>{" "}
              from the project root to bulk-import your{" "}
              <code className="text-[var(--color-accent-orange)]">google-prep/</code>{" "}
              markdown.
            </p>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
