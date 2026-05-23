import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Lazy DB client.
 *
 * `db` is a Proxy that defers connection until first use. This means importing
 * `db` from a module does NOT fail when DATABASE_URL is missing — only actual
 * queries throw. That keeps the landing page renderable before the user has
 * filled in `.env.local`.
 */

declare global {
  // eslint-disable-next-line no-var
  var __pg__: ReturnType<typeof postgres> | undefined;
  // eslint-disable-next-line no-var
  var __db__: PostgresJsDatabase<typeof schema> | undefined;
}

function ensureClient(): ReturnType<typeof postgres> {
  if (global.__pg__) return global.__pg__;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local — see practice-platform/README.md §4 for the Supabase setup steps.",
    );
  }
  const client = postgres(connectionString, {
    prepare: false,
    max: 5,
  });
  if (process.env.NODE_ENV !== "production") {
    global.__pg__ = client;
  }
  return client;
}

function ensureDb(): PostgresJsDatabase<typeof schema> {
  if (global.__db__) return global.__db__;
  const realDb = drizzle(ensureClient(), { schema, casing: "snake_case" });
  if (process.env.NODE_ENV !== "production") {
    global.__db__ = realDb;
  }
  return realDb;
}

export const db = new Proxy({} as PostgresJsDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    const real = ensureDb();
    const value = Reflect.get(real, prop, receiver);
    return typeof value === "function" ? value.bind(real) : value;
  },
}) satisfies PostgresJsDatabase<typeof schema>;
