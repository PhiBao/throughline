import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const base = process.env.BASE_URL ?? "http://localhost:3111";

const pages = [
  { name: "landing", path: "/" },
  { name: "practice", path: "/practice" },
  { name: "client-story", path: "/client/maya" },
  { name: "client-brief", path: "/client/maya?tab=brief" },
  { name: "client-plan", path: "/client/maya?tab=plan" },
  { name: "client-audit", path: "/client/maya?tab=audit" },
  { name: "capture", path: "/client/maya/capture" },
  { name: "client-view", path: "/client/maya/client-view" },
  { name: "proof", path: "/proof" },
];

const widths = [1440, 1024, 390];

async function main() {
  mkdirSync("docs/screens", { recursive: true });
  const browser = await chromium.launch();
  const results: { page: string; width: number; violations: { id: string; impact?: string; nodes: number }[] }[] = [];

  for (const entry of pages) {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      const response = await page.goto(`${base}${entry.path}`, { waitUntil: "networkidle" });
      if (!response || !response.ok()) {
        console.log(`FAIL ${entry.name} ${width}: HTTP ${response?.status()}`);
        await context.close();
        continue;
      }
      await page.screenshot({ path: `docs/screens/${entry.name}-${width}.png`, fullPage: true });
      if (width === 1440) {
        const axe = await new AxeBuilder({ page }).analyze();
        const violations = axe.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact ?? undefined,
          nodes: violation.nodes.length,
        }));
        results.push({ page: entry.name, width, violations });
        console.log(
          `${entry.name}: ${violations.length ? violations.map((v) => `${v.id}(${v.impact}, ${v.nodes})`).join(", ") : "axe clean"}`,
        );
      } else {
        console.log(`${entry.name} ${width}: screenshot`);
      }
      await context.close();
    }
  }

  const serious = results.flatMap((result) =>
    result.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical"),
  );
  console.log(`\nserious/critical violations: ${serious.length}`);
  await browser.close();
  if (serious.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
