import { expect, test } from "@playwright/test";

/**
 * One end-to-end path through the product, against a seeded Meko account.
 * It runs the real agents (live model calls), so it is slow by design and not
 * part of CI, which has no Meko key.
 */
test("advisor walks the memory loop", async ({ page }) => {
  await page.goto("/practice");
  await expect(page.getByRole("link", { name: /Maya Chen/ })).toBeVisible();
  await page.getByRole("link", { name: /Maya Chen/ }).click();

  await expect(page.getByText("The story so far")).toBeVisible();
  await expect(page.getByText(/remembered/)).toBeVisible();

  await page.getByRole("link", { name: "Brief" }).click();

  // Retry the click until React is hydrated and the run actually starts.
  await expect(async () => {
    await page.getByRole("button", { name: /Prepare/ }).click();
    await expect(page.getByRole("button", { name: /Preparing/ })).toBeVisible({ timeout: 4000 });
  }).toPass({ timeout: 60_000 });

  await expect(page.getByRole("heading", { name: "Relationship", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Why this?" }).first().click();
  const openDialog = page.locator("dialog[open]");
  await expect(openDialog).toContainText("Reasoning");
  await expect(openDialog).toContainText("What it remembered");
  await page.keyboard.press("Escape");
  await expect(openDialog).toHaveCount(0);

  await page.goto("/client/maya/capture");
  await page
    .getByLabel("Meeting notes")
    .fill(
      "Maya called. She decided to keep the 12-month cash reserve and to send her brother the care documents this week. She is tired but relieved.",
    );
  await expect(async () => {
    await page.getByRole("button", { name: "Extract what matters" }).click();
    await expect(page.getByRole("button", { name: /Reading the notes/ })).toBeVisible({ timeout: 4000 });
  }).toPass({ timeout: 60_000 });

  await expect(page.getByRole("button", { name: "Keep private" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Keep private" }).first().click();
  await expect(page.getByText(/private/).first()).toBeVisible();

  await page.goto("/client/maya/client-view");
  await expect(page.getByText("Advisor controls")).toBeVisible();
});
