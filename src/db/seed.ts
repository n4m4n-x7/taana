import { closeDemoDb, getDb } from "./index";
import { seedDatabase } from "./seed-data";

async function main() {
  console.log("Seeding TAANA database...");
  const db = await getDb();
  await seedDatabase(db);
  await closeDemoDb();
  console.log("Seed completed idempotently.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
