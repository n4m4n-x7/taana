import path from "path";
import fs from "fs";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { neon } from "@neondatabase/serverless";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";
import { getDatabaseUrl, getRuntimeMode } from "@/lib/config";

export type TaanaDb = ReturnType<typeof drizzlePglite<typeof schema>>;

interface GlobalDbState {
  __taanaDb?: TaanaDb;
  __taanaDbReady?: Promise<TaanaDb>;
  __taanaPglite?: PGlite;
  __taanaPgPool?: Pool;
  __taanaMode?: "connected" | "demo";
}

const g = globalThis as unknown as GlobalDbState;

async function applySqlMigrationsToPglite(client: PGlite): Promise<void> {
  const drizzleDir = path.join(process.cwd(), "drizzle");
  if (!fs.existsSync(drizzleDir)) {
    throw new Error("Missing ./drizzle directory. Run `npm run db:generate` first.");
  }

  await client.exec(`
    CREATE TABLE IF NOT EXISTS _taana_migrations (
      filename text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  const files = fs
    .readdirSync(drizzleDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const appliedRes = await client.query<{ filename: string }>(
    "SELECT filename FROM _taana_migrations"
  );
  const applied = new Set(appliedRes.rows.map((r) => r.filename));

  for (const file of files) {
    if (applied.has(file)) continue;
    const rawSql = fs.readFileSync(path.join(drizzleDir, file), "utf8");
    const statements = rawSql
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    for (const stmt of statements) {
      await client.exec(stmt);
    }
    await client.query("INSERT INTO _taana_migrations (filename) VALUES ($1)", [file]);
  }
}

async function initDb(): Promise<TaanaDb> {
  const mode = getRuntimeMode();
  const dbUrl = getDatabaseUrl();

  if (mode === "connected") {
    if (!dbUrl) {
      throw new Error(
        "Connected mode requested without DATABASE_URL. Refuse to silently fall back to demo database."
      );
    }
    g.__taanaMode = "connected";
    if (dbUrl.includes("neon.tech") || process.env.TAANA_USE_NEON_HTTP === "true") {
      const sqlClient = neon(dbUrl);
      // Note: neon-http lacks multi-statement interactive tx in some drivers; pg Pool works universally
      // against Neon pooled TLS endpoints as well, so we prefer pg Pool when non-edge Node runtime is used.
      if (process.env.TAANA_USE_NEON_HTTP === "true") {
        return drizzleNeon(sqlClient, { schema }) as unknown as TaanaDb;
      }
    }
    const pool = new Pool({
      connectionString: dbUrl,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: true },
    });
    g.__taanaPgPool = pool;
    return drizzlePg(pool, { schema }) as unknown as TaanaDb;
  }

  // Explicit local demonstration mode backed by embedded PostgreSQL (PGlite)
  g.__taanaMode = "demo";
  const useMemory = process.env.TAANA_DEMO_IN_MEMORY === "true";
  const dataDir = useMemory
    ? undefined
    : path.resolve(/*turbopackIgnore: true*/ process.env.TAANA_DEMO_DATA_DIR || path.join(process.cwd(), ".taana-data", "pgdata"));

  if (dataDir) {
    fs.mkdirSync(path.dirname(dataDir), { recursive: true });
  }

  const client = dataDir ? new PGlite(dataDir) : new PGlite();
  g.__taanaPglite = client;
  await client.waitReady;
  await applySqlMigrationsToPglite(client);

  const dbInstance = drizzlePglite(client, { schema });

  // Auto-seed once on fresh demo database ONLY if districts table is empty
  const countRes = await client.query<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM districts");
  if (Number(countRes.rows[0]?.cnt ?? "0") === 0) {
    const { seedDatabase } = await import("./seed-data");
    await seedDatabase(dbInstance);
  }

  return dbInstance;
}

export async function getDb(): Promise<TaanaDb> {
  if (g.__taanaDb) return g.__taanaDb;
  if (!g.__taanaDbReady) {
    g.__taanaDbReady = initDb()
      .then((instance) => {
        g.__taanaDb = instance;
        return instance;
      })
      .catch((err) => {
        g.__taanaDbReady = undefined;
        throw err;
      });
  }
  return g.__taanaDbReady;
}

export async function closeDemoDb(): Promise<void> {
  if (g.__taanaPglite) {
    await g.__taanaPglite.close();
    g.__taanaPglite = undefined;
  }
  if (g.__taanaPgPool) {
    await g.__taanaPgPool.end();
    g.__taanaPgPool = undefined;
  }
  g.__taanaDb = undefined;
  g.__taanaDbReady = undefined;
}
