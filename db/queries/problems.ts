import { db } from "@/db/client";
import { problems, patterns, collections, collectionProblems } from "@/db/schema";
import { and, asc, eq, inArray } from "drizzle-orm";

export type ProblemWithPattern = Awaited<ReturnType<typeof listProblems>>[number];

export async function listProblems(opts: {
  patternSlug?: string;
  difficulty?: "easy" | "medium" | "hard";
  collectionSlug?: string;
} = {}) {
  let problemIdFilter: string[] | undefined;

  if (opts.collectionSlug) {
    const cp = await db
      .select({ id: collectionProblems.problemId })
      .from(collectionProblems)
      .innerJoin(collections, eq(collections.id, collectionProblems.collectionId))
      .where(eq(collections.slug, opts.collectionSlug))
      .orderBy(asc(collectionProblems.position));
    problemIdFilter = cp.map((r) => r.id);
    if (problemIdFilter.length === 0) return [];
  }

  const conds = [];
  if (opts.difficulty) conds.push(eq(problems.difficulty, opts.difficulty));
  if (problemIdFilter) conds.push(inArray(problems.id, problemIdFilter));

  const rows = await db
    .select({
      problem: problems,
      pattern: patterns,
    })
    .from(problems)
    .innerJoin(patterns, eq(patterns.id, problems.primaryPatternId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(asc(problems.title));

  let filtered = rows;
  if (opts.patternSlug) {
    filtered = rows.filter((r) => r.pattern.slug === opts.patternSlug);
  }
  return filtered.map((r) => ({ ...r.problem, pattern: r.pattern }));
}

export async function getProblemBySlug(slug: string) {
  const rows = await db
    .select({ problem: problems, pattern: patterns })
    .from(problems)
    .innerJoin(patterns, eq(patterns.id, problems.primaryPatternId))
    .where(eq(problems.slug, slug))
    .limit(1);
  if (!rows[0]) return null;
  return { ...rows[0].problem, pattern: rows[0].pattern };
}

export async function getProblemById(id: string) {
  const rows = await db
    .select({ problem: problems, pattern: patterns })
    .from(problems)
    .innerJoin(patterns, eq(patterns.id, problems.primaryPatternId))
    .where(eq(problems.id, id))
    .limit(1);
  if (!rows[0]) return null;
  return { ...rows[0].problem, pattern: rows[0].pattern };
}
