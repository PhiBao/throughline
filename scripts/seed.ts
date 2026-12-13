import { writeFileSync } from "node:fs";
import { loadEnv } from "./load-env";
import { seedAll } from "../lib/data/seed";

loadEnv();

async function main() {
  const report = await seedAll();
  writeFileSync(".seed.json", JSON.stringify(report, null, 2));
  console.log("\nSeed report");
  console.log(`  documents uploaded: ${report.documentsUploaded} (skipped ${report.documentsSkipped})`);
  console.log(`  memories added:     ${report.memoriesAdded} (promoted ${report.memoriesPromoted})`);
  console.log(`  artifacts:          ${report.artifacts}`);
  console.log(`  clients skipped:    ${report.clientsSkipped.join(", ") || "none"}`);
}

main().catch((error) => {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
