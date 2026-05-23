import Link from "next/link";
import { notFound } from "next/navigation";
import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { listNotes } from "@/db/queries/notes";
import { getCategoryMeta } from "@/lib/note-categories";
import { siteUrl } from "@/lib/env";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getCategoryMeta(category);
  const url = `${siteUrl()}/notes/${category}`;
  return {
    title: `${cat.name} notes`,
    description:
      cat.description ||
      `${cat.name} interview-prep notes — readable on any device.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${cat.name} — patternlab notes`,
      description: cat.description,
      url,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getCategoryMeta(category);
  const notes = await listNotes({ category, publishedOnly: true });
  if (notes.length === 0) notFound();

  const base = siteUrl();

  return (
    <div className="space-y-5">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "notes", item: `${base}/notes` },
            { "@type": "ListItem", position: 2, name: cat.name, item: `${base}/notes/${category}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${cat.name} notes`,
          numberOfItems: notes.length,
          itemListElement: notes.map((n, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${base}/notes/${n.category}/${n.slug}`,
            name: n.title,
          })),
        }}
      />
      <Breadcrumb
        items={[
          { label: "notes", href: "/notes" },
          { label: `${category}/` },
        ]}
      />

      <header>
        <h1
          className="font-mono text-2xl font-bold tracking-tight"
          style={{ color: cat.color }}
        >
          <span className="mr-2">{cat.glyph}</span>
          {cat.name}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--color-fg-muted)]">
          {cat.description}
        </p>
      </header>

      <GlassCard className="!p-0 overflow-hidden">
        <PanelHeader
          title={`${category}/`}
          meta={`${notes.length} ${notes.length === 1 ? "entry" : "entries"}`}
        />
        <ul className="divide-y divide-[var(--color-border-subtle)]">
          {notes.map((n) => (
            <li key={n.id}>
              <Link
                href={`/notes/${n.category}/${n.slug}`}
                className="grid gap-2 px-5 py-3 transition-colors hover:bg-[var(--color-bg-active)] sm:grid-cols-[200px_1fr_70px] sm:items-baseline sm:gap-4"
              >
                <code
                  className="truncate font-mono text-sm"
                  style={{ color: cat.color }}
                >
                  {n.slug}.md
                </code>
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm text-[var(--color-fg)]">
                    {n.title}
                  </p>
                  {n.summary && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-fg-muted)]">
                      {n.summary}
                    </p>
                  )}
                </div>
                <span className="text-right font-mono text-[11px] text-[var(--color-fg-subtle)]">
                  {n.readingMinutes ? `~${n.readingMinutes}m` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
