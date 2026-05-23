import {
  pgTable,
  text,
  uuid,
  smallint,
  integer,
  boolean,
  timestamp,
  date,
  pgEnum,
  primaryKey,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql, relations } from "drizzle-orm";

// ──────────────── Enums ────────────────

export const difficultyEnum = pgEnum("difficulty_t", ["easy", "medium", "hard"]);
export const attemptStatusEnum = pgEnum("attempt_status_t", [
  "in_progress",
  "solved",
  "gave_up",
  "abandoned",
]);
export const languageEnum = pgEnum("language_t", [
  "python",
  "cpp",
  "java",
  "javascript",
  "typescript",
  "go",
  "rust",
  "other",
]);

// ──────────────── profiles ────────────────

export const profiles = pgTable(
  "profiles",
  {
    userId: text("user_id").primaryKey(), // Clerk user id
    username: text("username").notNull(),
    displayName: text("display_name").notNull(),
    avatarUrl: text("avatar_url"),
    bio: text("bio"),
    isPublic: boolean("is_public").notNull().default(true),
    targetRole: text("target_role"),
    targetDate: date("target_date"),
    timezone: text("timezone").default("UTC"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("profiles_username_lower_idx").on(sql`lower(${t.username})`),
  ],
);

// ──────────────── patterns ────────────────

export const patterns = pgTable("patterns", {
  id: smallint("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortDesc: text("short_desc").notNull(),
  longDescMd: text("long_desc_md"),
  dsaPrepFile: text("dsa_prep_file"),
  colorHex: text("color_hex"),
  displayOrder: smallint("display_order").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ──────────────── problems ────────────────

export const problems = pgTable(
  "problems",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    externalSource: text("external_source").notNull().default("leetcode"),
    externalId: text("external_id"),
    externalUrl: text("external_url").notNull(),
    difficulty: difficultyEnum("difficulty").notNull(),
    primaryPatternId: smallint("primary_pattern_id")
      .notNull()
      .references(() => patterns.id),
    isPremium: boolean("is_premium").default(false),
    estimatedMinutes: smallint("estimated_minutes"),
    editorialMd: text("editorial_md"),
    isPublished: boolean("is_published").default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("problems_pattern_idx").on(t.primaryPatternId),
    index("problems_difficulty_idx").on(t.difficulty),
  ],
);

// ──────────────── collections ────────────────

export const collections = pgTable("collections", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  descriptionMd: text("description_md"),
  isCurated: boolean("is_curated").default(true),
  creatorId: text("creator_id").references(() => profiles.userId, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const collectionProblems = pgTable(
  "collection_problems",
  {
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    weekNumber: integer("week_number"),
  },
  (t) => [
    primaryKey({ columns: [t.collectionId, t.problemId] }),
    index("cp_position_idx").on(t.collectionId, t.position),
  ],
);

// ──────────────── attempts ────────────────

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.userId, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    durationSec: integer("duration_sec").generatedAlwaysAs(
      sql`EXTRACT(EPOCH FROM (finished_at - started_at))::int`,
    ),
    status: attemptStatusEnum("status").notNull().default("in_progress"),
    language: languageEnum("language"),
    attemptNumber: smallint("attempt_number").notNull(),
    notesMd: text("notes_md"),
    codeSnapshot: text("code_snapshot"),
    confidence: smallint("confidence"),
    usedHints: boolean("used_hints").default(false),
    lookedUpSolution: boolean("looked_up_solution").default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("attempts_confidence_chk", sql`${t.confidence} IS NULL OR (${t.confidence} BETWEEN 1 AND 5)`),
    index("attempts_user_problem_idx").on(t.userId, t.problemId),
    index("attempts_user_started_idx").on(t.userId, t.startedAt),
    index("attempts_user_status_idx").on(t.userId, t.status),
  ],
);

// ──────────────── notes ────────────────

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    contentMd: text("content_md").notNull(),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    sortOrder: integer("sort_order").notNull().default(0),
    readingMinutes: integer("reading_minutes"),
    isPublished: boolean("is_published").notNull().default(true),
    sourcePath: text("source_path"),
    viewCount: integer("view_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("notes_category_slug_idx").on(t.category, t.slug),
    index("notes_category_sort_idx").on(t.category, t.sortOrder),
    index("notes_published_idx").on(t.isPublished),
  ],
);

// ──────────────── daily_activity ────────────────

export const dailyActivity = pgTable(
  "daily_activity",
  {
    userId: text("user_id")
      .notNull()
      .references(() => profiles.userId, { onDelete: "cascade" }),
    activityDate: date("activity_date").notNull(),
    problemsAttempted: smallint("problems_attempted").notNull().default(0),
    problemsSolved: smallint("problems_solved").notNull().default(0),
    totalSeconds: integer("total_seconds").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.userId, t.activityDate] })],
);

// ──────────────── relations ────────────────

export const profilesRelations = relations(profiles, ({ many }) => ({
  attempts: many(attempts),
  daily: many(dailyActivity),
}));

export const patternsRelations = relations(patterns, ({ many }) => ({
  problems: many(problems),
}));

export const problemsRelations = relations(problems, ({ one, many }) => ({
  primaryPattern: one(patterns, {
    fields: [problems.primaryPatternId],
    references: [patterns.id],
  }),
  attempts: many(attempts),
  collections: many(collectionProblems),
}));

export const collectionsRelations = relations(collections, ({ many }) => ({
  problems: many(collectionProblems),
}));

export const collectionProblemsRelations = relations(collectionProblems, ({ one }) => ({
  collection: one(collections, {
    fields: [collectionProblems.collectionId],
    references: [collections.id],
  }),
  problem: one(problems, {
    fields: [collectionProblems.problemId],
    references: [problems.id],
  }),
}));

export const attemptsRelations = relations(attempts, ({ one }) => ({
  profile: one(profiles, {
    fields: [attempts.userId],
    references: [profiles.userId],
  }),
  problem: one(problems, {
    fields: [attempts.problemId],
    references: [problems.id],
  }),
}));

// Type exports
export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type Pattern = typeof patterns.$inferSelect;
export type Problem = typeof problems.$inferSelect;
export type Collection = typeof collections.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
export type NewAttempt = typeof attempts.$inferInsert;
export type DailyActivity = typeof dailyActivity.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;
