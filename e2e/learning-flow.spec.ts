import { expect, test } from "@playwright/test";

test("student preview answers the core dashboard questions", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Good evening, Maya." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Upcoming work" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Course constellations" })).toBeVisible();
  await expect(page.getByText("7 of 10 complete")).toBeVisible();
});

test("instructor can reach the review and gradebook surfaces", async ({ page }) => {
  await page.goto("/instructor");
  await expect(page.getByRole("heading", { name: "Welcome back, Dr. Fields." })).toBeVisible();
  await page.getByRole("link", { name: "Open review queue" }).click();
  await expect(page.getByRole("heading", { name: "Review queue" })).toBeVisible();
  await page.goto("/instructor/gradebook");
  await expect(page.getByRole("heading", { name: "Gradebook" })).toBeVisible();
});

test("administrator sees security-oriented management surfaces", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Aster Academy overview" })).toBeVisible();
  await page.goto("/admin/audit");
  await expect(page.getByRole("heading", { name: "Audit log" })).toBeVisible();
});

test("login recovery uses generic language", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(page.getByText("If an account is eligible")).toBeVisible();
});
