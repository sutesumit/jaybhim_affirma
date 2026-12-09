import { expect, test } from "@playwright/test";

test.describe("buy-print flow", () => {
  test("buy button shows shipping form and switches to Pay button", async ({ page }) => {
    await page.goto("/documentary-portfolio");
    await page.locator("img").first().click();
    await page.getByRole("button", { name: /buy photo/i }).click();
    await expect(page.getByLabel(/name/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /pay for print/i }),
    ).toBeVisible();
  });

  test("unauthenticated user sees auth card when buy is clicked", async ({
    page,
  }) => {
    await page.goto("/documentary-portfolio");
    await page.context().clearCookies();
    await page.locator("img").first().click();
    await page.getByRole("button", { name: /buy photo/i }).click();
    await expect(page.getByText(/authentication required/i)).toBeVisible();
  });

  test("empty form shows validation errors", async ({ page }) => {
    await page.goto("/documentary-portfolio");
    await page.locator("img").first().click();
    await page.getByRole("button", { name: /buy photo/i }).click();
    await page.getByRole("button", { name: /pay for print/i }).click();
    await expect(page.getByText(/name is required/i)).toBeVisible();
  });

  test("full buy flow opens Razorpay checkout", async ({ page }) => {
    await page.goto("/documentary-portfolio");
    await page.locator("img").first().click();
    await page.getByRole("button", { name: /buy photo/i }).click();

    const nameInput = page.getByLabel(/name/i);
    await nameInput.fill("Test User");
    const phoneInput = page.getByLabel(/phone/i);
    await phoneInput.fill("9876543210");
    const emailInput = page.getByLabel(/email/i);
    await emailInput.fill("test@example.com");
    const addressInput = page.getByLabel(/address/i);
    await addressInput.fill("123 Test Street");
    const cityInput = page.getByLabel(/city/i);
    await cityInput.fill("Mumbai");
    const pincodeInput = page.getByLabel(/pincode/i);
    await pincodeInput.fill("400001");

    await page.getByRole("button", { name: /pay for print/i }).click();

    await expect(
      page.locator('iframe[title="Razorpay"]').first(),
    ).toBeVisible({ timeout: 10000 });
  });
});
