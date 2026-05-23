/**
 * Hardcoded metadata for note categories. The actual notes live in the DB,
 * but each category has a stable display name, icon, and sort order here.
 *
 * If you add a new category in the admin UI that isn't in this map, it falls
 * back to default metadata.
 */
export type CategoryMeta = {
  slug: string;
  name: string;
  glyph: string;
  description: string;
  order: number;
  color?: string;
};

export const CATEGORIES: Record<string, CategoryMeta> = {
  "dsa-prep": {
    slug: "dsa-prep",
    name: "DSA Prep",
    glyph: "◇",
    description:
      "Patterns, data structures, algorithms — the canonical interview-prep notes.",
    order: 1,
    color: "#22d3ee",
  },
  "system-design": {
    slug: "system-design",
    name: "System Design",
    glyph: "◐",
    description:
      "DDIA chapters, common designs, capacity planning, communication patterns.",
    order: 2,
    color: "#a855f7",
  },
  behavioral: {
    slug: "behavioral",
    name: "Behavioral",
    glyph: "◭",
    description: "STAR stories, common questions, Googleyness signals.",
    order: 3,
    color: "#3fb950",
  },
  general: {
    slug: "general",
    name: "General",
    glyph: "◷",
    description: "Plans, schedules, references — the meta layer.",
    order: 4,
    color: "#d29922",
  },
  misc: {
    slug: "misc",
    name: "Misc",
    glyph: "○",
    description: "Anything else.",
    order: 99,
    color: "#8d96a0",
  },
};

export function getCategoryMeta(slug: string): CategoryMeta {
  return (
    CATEGORIES[slug] ?? {
      slug,
      name: slug.replace(/-/g, " "),
      glyph: "○",
      description: "",
      order: 50,
      color: "#8d96a0",
    }
  );
}

export function listCategoryMetas(): CategoryMeta[] {
  return Object.values(CATEGORIES).sort((a, b) => a.order - b.order);
}
