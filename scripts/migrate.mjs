// Applies pending Drizzle migrations before `next build`.
// The home page prerenders the FAQ from the database, so the schema must exist before the build.
// Plain ESM on purpose: runs with bare `node`, no TypeScript toolchain or esbuild needed on Vercel.

import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

// `next build` reads .env.local by itself; this script must do it explicitly (local builds only).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// DDL goes through Neon's direct connection when available (set by the Vercel integration).
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!url) {
  console.log("[migrate] No DATABASE_URL: skipped (the FAQ will be empty in this build).");
} else {
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  try {
    await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
    console.log("[migrate] Database schema is up to date.");
  } finally {
    await pool.end();
  }
}
