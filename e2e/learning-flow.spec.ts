import { expect, test } from "@playwright/test";

test("student preview answers the core dashboard questions", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Good evening, Maya." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Upcoming work" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your classes" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mathematics" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Computer Science" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Humanities" })).toBeVisible();
  await expect(page.getByText("7 of 10 complete")).toBeVisible();
});

test("student can use the assignment submission window", async ({ page }) => {
  await page.goto("/assignments/20000000-0000-0000-0000-000000000001");
  await expect(page.getByRole("heading", { name: "Turn in your work" })).toBeVisible();
  await page.locator('input[name="submissionFile"]').setInputFiles({
    name: "linear-models.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("Aster Academy sample submission"),
  });
  const selectedFiles = await page
    .locator('input[name="submissionFile"]')
    .evaluate((input: HTMLInputElement) => input.files?.length);
  expect(selectedFiles).toBe(1);
  await page.getByRole("button", { name: "Submit work" }).click();
  await expect(page.getByText("Work submitted. Nice landing.")).toBeVisible();
});

test("student can explore the optional observatory without game controls", async ({ page }) => {
  await page.goto("/observatory");
  await expect(page.getByRole("heading", { name: "Aster Observatory" })).toBeVisible();
  await expect(page.getByText("No driving. No game controls.")).toBeVisible();
  await page.getByRole("button", { name: "Discover Observatory laptop" }).click();
  await expect(page.getByRole("heading", { name: "The Signal Console" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Computer Science" })).toBeVisible();
});

test("instructor can reach the review and gradebook surfaces", async ({ page }) => {
  await page.goto("/instructor");
  await expect(page.getByRole("heading", { name: "Welcome back, Dr. Park." })).toBeVisible();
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
