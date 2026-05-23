import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/breadcrumb";
import { JsonLd } from "@/components/json-ld";
import { Markdown } from "@/lib/markdown";
import { siteUrl } from "@/lib/env";
import {
  getNeighbours,
  getNoteByCategoryAndSlug,
  incrementViewCount,
} from "@/db/queries/notes";
import { getCategoryMeta } from "@/lib/note-categories";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const note = await getNoteByCategoryAndSlug(category, slug);
  if (!note) return { title: "not found" };
  const url = `${siteUrl()}/notes/${category}/${slug}`;
  return {
    title: note.title,
    description:
      note.summary ?? `${note.title} — interview-prep notes on patternlab.`,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: note.title,
      description: note.summary ?? undefined,
      modifiedTime: new Date(note.updatedAt).toISOString(),
      tags: note.tags ?? undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: note.title,
      description: note.summary ?? undefined,
    },
  };
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const note = await getNoteByCategoryAndSlug(category, slug);
  if (!note || !note.isPublished) notFound();

  const cat = getCategoryMeta(note.category);
  const { prev, next } = await getNeighbours(note.category, note.sortOrder);

  // Fire-and-forget; don't await so it doesn't block render
  incrementViewCount(note.id).catch(() => {});

  const base = siteUrl();
  const noteUrl = `${base}/notes/${note.category}/${note.slug}`;

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: note.title,
          description: note.summary ?? undefined,
          datePublished: new Date(note.createdAt).toISOString(),
          dateModified: new Date(note.updatedAt).toISOString(),
          mainEntityOfPage: noteUrl,
          url: noteUrl,
          articleSection: cat.name,
          keywords: (note.tags ?? []).join(", "),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "notes", item: `${base}/notes` },
            {
              "@type": "ListItem",
              position: 2,
              name: cat.name,
              item: `${base}/notes/${note.category}`,
            },
            { "@type": "ListItem", position: 3, name: note.title, item: noteUrl },
          ],
        }}
      />
      <Breadcrumb
        items={[
          { label: "notes", href: "/notes" },
          { label: `${category}/`, href: `/notes/${category}` },
          { label: `${slug}.md` },
        ]}
      />

      <header className="border-b border-[var(--color-border)] pb-5">
        <p className="mb-1 font-mono text-xs" style={{ color: cat.color }}>
          {cat.glyph} {cat.slug}/{slug}.md
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-fg)] sm:text-4xl">
          {note.title}
        </h1>
        {note.summary && (
          <p className="mt-2 text-base text-[var(--color-fg-muted)]">{note.summary}</p>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--color-fg-subtle)]">
          {note.readingMinutes && <span>~{note.readingMinutes} min read</span>}
          <span>·</span>
          <span>updated {new Date(note.updatedAt).toLocaleDateString()}</span>
          {note.tags?.length > 0 && (
            <>
              <span>·</span>
              <span className="flex flex-wrap gap-1.5">
                {note.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-sm border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 text-[10px]"
                  >
                    {t}
                  </span>
                ))}
              </span>
            </>
          )}
        </p>
      </header>

      <div className="prose">
        <Markdown>{note.contentMd}</Markdown>
      </div>

      <nav className="grid gap-3 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/notes/${note.category}/${prev.slug}`}
            className="group rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3 transition-colors hover:border-[var(--color-fg-subtle)] hover:bg-[var(--color-bg-active)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
              ← previous
            </p>
            <p className="mt-1 truncate font-mono text-sm text-[var(--color-fg)] group-hover:text-[var(--color-accent-blue)]">
              {prev.title}
            </p>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/notes/${note.category}/${next.slug}`}
            className="group rounded-md border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3 text-right transition-colors hover:border-[var(--color-fg-subtle)] hover:bg-[var(--color-bg-active)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-fg-muted)]">
              next →
            </p>
            <p className="mt-1 truncate font-mono text-sm text-[var(--color-fg)] group-hover:text-[var(--color-accent-blue)]">
              {next.title}
            </p>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <p className="font-mono text-[11px] text-[var(--color-fg-subtle)]">
        // {note.viewCount} {note.viewCount === 1 ? "view" : "views"}
      </p>
    </article>
  );
}
