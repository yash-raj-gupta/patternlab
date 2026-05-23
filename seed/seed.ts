/**
 * Seed script. Populates patterns, problems, and the Neetcode-150 collection.
 *
 * Usage: pnpm seed
 *
 * Idempotent: re-running upserts existing rows by slug.
 */
import { config as loadEnv } from "dotenv";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";

// Resolve __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from .env.local first, then fall back to .env
loadEnv({ path: ".env.local" });
loadEnv();

import * as schema from "../db/schema";
import {
  patterns,
  problems,
  collections,
  collectionProblems,
  notes,
} from "../db/schema";

type PatternSeed = {
  id: number;
  slug: string;
  name: string;
  shortDesc: string;
  dsaPrepFile: string | null;
  colorHex: string | null;
  displayOrder: number;
};

type ProblemSeed = {
  title: string;
  slug: string;
  leetcodeSlug: string;
  difficulty: "easy" | "medium" | "hard";
  patternSlug: string;
  week: number;
};

const NEETCODE_COLLECTION = {
  slug: "neetcode-150",
  name: "Neetcode 150 (12-week)",
  descriptionMd:
    "The 12-week Neetcode 150 schedule. ~13 problems per week, organized by pattern. " +
    "Start at week 1, do every problem twice (initial + 3-day re-attempt).",
};

const ESTIMATED_MINUTES: Record<string, number> = {
  easy: 15,
  medium: 30,
  hard: 45,
};

async function readJSON<T>(file: string): Promise<T> {
  const txt = await fs.readFile(path.join(__dirname, file), "utf8");
  return JSON.parse(txt);
}

async function tryReadDsaPrep(filename: string | null): Promise<string | null> {
  if (!filename) return null;
  // Look in ../../google-prep/dsa-prep/<filename> first, then ../content/dsa-prep
  const candidates = [
    path.resolve(__dirname, "..", "..", "google-prep", "dsa-prep", filename),
    path.resolve(__dirname, "..", "content", "dsa-prep", filename),
  ];
  for (const p of candidates) {
    try {
      return await fs.readFile(p, "utf8");
    } catch {
      // try next
    }
  }
  return null;
}

async function main() {
  const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL or DIRECT_URL must be set in .env.local");
    process.exit(1);
  }

  const client = postgres(url, { max: 1, prepare: false });
  const db = drizzle(client, { schema, casing: "snake_case" });

  console.log("→ Loading seed data…");
  const patternSeeds = await readJSON<PatternSeed[]>("./patterns.json");
  const problemSeeds = await readJSON<ProblemSeed[]>("./problems.json");

  // 1. Patterns (with optional long_desc_md from dsa-prep)
  console.log(`→ Upserting ${patternSeeds.length} patterns…`);
  for (const p of patternSeeds) {
    const longDesc = await tryReadDsaPrep(p.dsaPrepFile);
    await db
      .insert(patterns)
      .values({
        id: p.id,
        slug: p.slug,
        name: p.name,
        shortDesc: p.shortDesc,
        longDescMd: longDesc,
        dsaPrepFile: p.dsaPrepFile,
        colorHex: p.colorHex,
        displayOrder: p.displayOrder,
      })
      .onConflictDoUpdate({
        target: patterns.id,
        set: {
          name: p.name,
          shortDesc: p.shortDesc,
          longDescMd: longDesc,
          dsaPrepFile: p.dsaPrepFile,
          colorHex: p.colorHex,
          displayOrder: p.displayOrder,
        },
      });
  }

  // 2. Problems
  console.log(`→ Upserting ${problemSeeds.length} problems…`);
  const allPatterns = await db.select().from(patterns);
  const patternBySlug = new Map(allPatterns.map((p) => [p.slug, p]));

  for (const prob of problemSeeds) {
    const pattern = patternBySlug.get(prob.patternSlug);
    if (!pattern) {
      console.warn(`  ! Skipping ${prob.title}: unknown pattern ${prob.patternSlug}`);
      continue;
    }
    await db
      .insert(problems)
      .values({
        slug: prob.slug,
        title: prob.title,
        externalSource: "leetcode",
        externalUrl: `https://leetcode.com/problems/${prob.leetcodeSlug}/`,
        difficulty: prob.difficulty,
        primaryPatternId: pattern.id,
        estimatedMinutes: ESTIMATED_MINUTES[prob.difficulty],
        isPublished: true,
      })
      .onConflictDoUpdate({
        target: problems.slug,
        set: {
          title: prob.title,
          externalUrl: `https://leetcode.com/problems/${prob.leetcodeSlug}/`,
          difficulty: prob.difficulty,
          primaryPatternId: pattern.id,
          updatedAt: new Date(),
        },
      });
  }

  // 3. Collection (Neetcode 150)
  console.log("→ Upserting Neetcode 150 collection…");
  let [collection] = await db
    .select()
    .from(collections)
    .where(eq(collections.slug, NEETCODE_COLLECTION.slug));
  if (!collection) {
    [collection] = await db
      .insert(collections)
      .values({
        slug: NEETCODE_COLLECTION.slug,
        name: NEETCODE_COLLECTION.name,
        descriptionMd: NEETCODE_COLLECTION.descriptionMd,
        isCurated: true,
      })
      .returning();
  } else {
    await db
      .update(collections)
      .set({
        name: NEETCODE_COLLECTION.name,
        descriptionMd: NEETCODE_COLLECTION.descriptionMd,
      })
      .where(eq(collections.id, collection.id));
  }

  // 4. Wire problems into the collection (clean rebuild)
  console.log("→ Linking problems → collection…");
  await db.delete(collectionProblems).where(eq(collectionProblems.collectionId, collection.id));

  const allProblems = await db.select().from(problems);
  const problemBySlug = new Map(allProblems.map((p) => [p.slug, p]));

  for (let i = 0; i < problemSeeds.length; i++) {
    const seed = problemSeeds[i];
    const prob = problemBySlug.get(seed.slug);
    if (!prob) continue;
    await db.insert(collectionProblems).values({
      collectionId: collection.id,
      problemId: prob.id,
      position: i + 1,
      weekNumber: seed.week,
    });
  }

  // 5. Notes — bulk-import markdown from ../google-prep/
  console.log("→ Importing markdown notes from ../google-prep/…");
  const noteSeeds = await collectMarkdownNotes();
  let imported = 0;
  for (const n of noteSeeds) {
    await db
      .insert(notes)
      .values({
        slug: n.slug,
        category: n.category,
        title: n.title,
        summary: n.summary ?? null,
        contentMd: n.contentMd,
        sortOrder: n.sortOrder,
        readingMinutes: n.readingMinutes,
        sourcePath: n.sourcePath,
        isPublished: true,
      })
      .onConflictDoUpdate({
        target: [notes.category, notes.slug],
        set: {
          title: n.title,
          summary: n.summary ?? null,
          contentMd: n.contentMd,
          sortOrder: n.sortOrder,
          readingMinutes: n.readingMinutes,
          sourcePath: n.sourcePath,
          updatedAt: new Date(),
        },
      });
    imported++;
  }
  console.log(`  · imported ${imported} notes`);

  console.log("✓ Seed complete.");
  await client.end();
}

// ────────────── Markdown notes import ──────────────

type NoteSeed = {
  slug: string;
  category: string;
  title: string;
  summary: string | null;
  contentMd: string;
  sortOrder: number;
  readingMinutes: number;
  sourcePath: string;
};

const GOOGLE_PREP_ROOT = path.resolve(__dirname, "..", "..", "google-prep");

// Files we never import (meta/admin docs)
const SKIP_FILES = new Set([
  "platform-plan.md",
  "referral-targets.md", // contains personal contacts
]);

const SKIP_DIRS = new Set(["node_modules", ".git", "dsa-prep"]);

// dsa-prep gets explicit treatment so we control category naming and ordering.
const EXPLICIT_FOLDERS: { dir: string; category: string }[] = [
  { dir: "dsa-prep", category: "dsa-prep" },
  { dir: "system-design", category: "system-design" },
];

// Top-level files mapped to specific categories
const TOP_LEVEL_CATEGORY: Record<string, string> = {
  "behavioral-star.md": "behavioral",
  "neetcode-150.md": "general",
  "system-design-syllabus.md": "system-design",
  "README.md": "general",
};

function slugifyFilename(filename: string): { slug: string; sortOrder: number } {
  const base = filename.replace(/\.md$/i, "");
  // Capture leading digits like "01-arrays-hashing" → sort 1, slug "arrays-hashing"
  const m = base.match(/^(\d+)[-_](.+)$/);
  if (m) {
    return { slug: m[2].toLowerCase(), sortOrder: parseInt(m[1], 10) };
  }
  return { slug: base.toLowerCase(), sortOrder: 999 };
}

function extractTitle(md: string, fallback: string): string {
  const lines = md.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("# ")) {
      return trimmed.replace(/^#+\s+/, "").trim();
    }
    if (trimmed.length > 0 && !trimmed.startsWith("---")) break;
  }
  return fallback;
}

function extractSummary(md: string): string | null {
  // First non-heading, non-empty paragraph
  const lines = md.split("\n");
  let inFrontmatter = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line === "---") {
      inFrontmatter = !inFrontmatter;
      continue;
    }
    if (inFrontmatter) continue;
    if (!line) continue;
    if (line.startsWith("#")) continue;
    if (line.startsWith(">")) continue;
    if (line.startsWith("```")) continue;
    // Strip basic markdown emphasis
    const cleaned = line
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/__(.*?)__/g, "$1")
      .replace(/`(.*?)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    return cleaned.length > 220 ? cleaned.slice(0, 217) + "…" : cleaned;
  }
  return null;
}

function estimateReadingMinutes(md: string): number {
  const words = md.replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

async function collectMarkdownNotes(): Promise<NoteSeed[]> {
  const out: NoteSeed[] = [];

  // Sanity: does the google-prep folder exist?
  try {
    await fs.access(GOOGLE_PREP_ROOT);
  } catch {
    console.warn(`  ! ${GOOGLE_PREP_ROOT} not found — skipping notes import`);
    return out;
  }

  // 1. Explicit folders
  for (const { dir, category } of EXPLICIT_FOLDERS) {
    const full = path.join(GOOGLE_PREP_ROOT, dir);
    try {
      const files = await fs.readdir(full);
      for (const file of files) {
        if (!file.endsWith(".md")) continue;
        if (SKIP_FILES.has(file)) continue;
        const filePath = path.join(full, file);
        const stat = await fs.stat(filePath);
        if (!stat.isFile()) continue;
        const md = await fs.readFile(filePath, "utf8");
        const { slug, sortOrder } = slugifyFilename(file);
        out.push({
          slug,
          category,
          title: extractTitle(md, slug),
          summary: extractSummary(md),
          contentMd: md,
          sortOrder,
          readingMinutes: estimateReadingMinutes(md),
          sourcePath: path.relative(GOOGLE_PREP_ROOT, filePath),
        });
      }
    } catch (err) {
      console.warn(`  ! could not read ${full}:`, err);
    }
  }

  // 2. Top-level .md files
  try {
    const entries = await fs.readdir(GOOGLE_PREP_ROOT);
    for (const entry of entries) {
      if (!entry.endsWith(".md")) continue;
      if (SKIP_FILES.has(entry)) continue;
      const filePath = path.join(GOOGLE_PREP_ROOT, entry);
      const stat = await fs.stat(filePath);
      if (!stat.isFile()) continue;
      const md = await fs.readFile(filePath, "utf8");
      const { slug, sortOrder } = slugifyFilename(entry);
      const category = TOP_LEVEL_CATEGORY[entry] ?? "general";
      out.push({
        slug,
        category,
        title: extractTitle(md, slug),
        summary: extractSummary(md),
        contentMd: md,
        sortOrder,
        readingMinutes: estimateReadingMinutes(md),
        sourcePath: path.relative(GOOGLE_PREP_ROOT, filePath),
      });
    }
  } catch (err) {
    console.warn(`  ! could not read top-level google-prep:`, err);
  }

  void SKIP_DIRS; // reserved for future recursion
  return out;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
