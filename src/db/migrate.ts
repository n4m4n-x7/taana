import path from "path";
import fs from "fs";
import { Pool } from "pg";
import { getDatabaseUrl, getRuntimeMode } from "@/lib/config";
import { closeDemoDb, getDb } from "./index";

async function main() {
  const mode = getRuntimeMode();
  if (mode === "demo") {
    console.log("Running migrations against local embedded PostgreSQL (PGlite demo mode)...");
    await getDb();
    await closeDemoDb();
    console.log("Demo database migrations verified.");
    return;
  }

  const dbUrl = process.env.DIRECT_DATABASE_URL?.trim() || getDatabaseUrl();
  if (!dbUrl) {
    throw new Error("DATABASE_URL or DIRECT_DATABASE_URL is required for connected migration.");
  }

  const drizzleDir = path.join(process.cwd(), "drizzle");
  const files = fs
    .readdirSync(drizzleDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const pool = new Pool({
    connectionString: dbUrl,
    ssl: dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: true },
  });

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS _taana_migrations (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    const appliedRes = await pool.query<{ filename: string }>("SELECT filename FROM _taana_migrations");
    const applied = new Set(appliedRes.rows.map((r) => r.filename));

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`Skipping already applied migration: ${file}`);
        continue;
      }
      console.log(`Applying migration: ${file}`);
      const rawSql = fs.readFileSync(path.join(drizzleDir, file), "utf8");
      const statements = rawSql
        .split("--> statement-breakpoint")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        for (const stmt of statements) {
          await client.query(stmt);
        }
        await client.query("INSERT INTO _taana_migrations (filename) VALUES ($1)", [file]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }
    console.log("All migrations applied successfully.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
