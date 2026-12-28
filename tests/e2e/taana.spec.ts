import { test, expect } from "@playwright/test";

test.describe("TAANA end-to-end hackathon workflows", () => {
  test("public editorial flow, Craft Passport, unknown/revoked QR, and Hindi toggle", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });

    // 1. Homepage editorial render & desktop screenshot
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Made by hand/i })).toBeVisible();
    await page.screenshot({ path: "docs/screenshots/01-homepage-desktop.png", fullPage: false });

    // Mobile homepage check (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "docs/screenshots/02-homepage-mobile.png", fullPage: false });
    await page.setViewportSize({ width: 1440, height: 900 });

    // 2. Buyer explores Lucknow products
    await page.goto("/marketplace?district=lucknow");
    await expect(page.getByText(/Gulnaar Hand-Embroidered Kurta/i)).toBeVisible();
    await page.screenshot({ path: "docs/screenshots/03-marketplace-lucknow.png" });

    // 3. Open product detail & linked Craft Passport
    await page.getByText(/Gulnaar Hand-Embroidered Kurta/i).first().click();
    await expect(page.getByText("LKO-CHK-2026-0042")).toBeVisible();
    await page.getByRole("link", { name: /View Craft Passport/i }).click();
    await expect(page.getByText(/Append-only hash chain verified/i)).toBeVisible();
    await page.screenshot({ path: "docs/screenshots/04-craft-passport.png" });

    // 4. Verify valid, revoked, and unknown QR IDs
    await page.goto("/verify?code=LKO-CHK-2026-0042");
    await expect(page.getByText(/Gulnaar Hand-Embroidered Kurta/i)).toBeVisible();

    await page.goto("/verify?code=LKO-CHK-2026-0099");
    await expect(page.getByText(/Revoked:/i)).toBeVisible();

    await page.goto("/verify?code=UNKNOWN-FAKE-404");
    await expect(page.getByText(/No matching Craft Passport/i)).toBeVisible();
    await page.screenshot({ path: "docs/screenshots/05-verify-unknown.png" });

    // 5. Toggle language between English and Hindi
    await page.goto("/");
    await page.getByTestId("locale-toggle").click();
    await expect(page.getByText(/हाथ से बना/i)).toBeVisible({ timeout: 10000 });
    await page.getByTestId("locale-toggle").click();
    await expect(page.getByText(/Made by hand/i)).toBeVisible({ timeout: 10000 });

    expect(consoleErrors.filter((e) => !e.includes("favicon"))).toEqual([]);
  });

  test("cooperative allocation, artisan Hindi workspace, RBAC, and order persistence", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Enter as Cooperative Manager -> Overview -> Allocation Engine
    await page.goto("/demo");
    await page.getByRole("button", { name: /Enter as Cooperative/i }).click();
    await expect(page).toHaveURL(/\/cooperative$/);
    await page.getByRole("link", { name: /Open allocation engine/i }).click();
    await expect(page).toHaveURL(/\/cooperative\/allocation/);
    await expect(page.getByText("WHL-2026-0101").first()).toBeVisible();
    await page.getByRole("button", { name: /Run capacity engine/i }).click();
    await expect(page.getByText(/Feasible multi-workshop allocation|Shortfall of/i).first()).toBeVisible();
    await page.screenshot({ path: "docs/screenshots/06-cooperative-allocation.png" });

    // Enter as Artisan (Hindi mobile view)
    await page.goto("/demo");
    await page.getByRole("button", { name: /Enter as Artisan/i }).click();
    await expect(page).toHaveURL(/\/artisan/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "docs/screenshots/07-artisan-hindi-mobile.png" });

    // Verify Gemini unavailable fallback keeps manual listing usable
    await page.goto("/artisan/products/new");
    await page.getByRole("button", { name: /विवरण ड्राफ़्ट बनाएं|Generate structured draft/i }).click();
    await expect(page.locator("main").getByText(/GEMINI_API_KEY|मैन्युअल|manual/i).first()).toBeVisible({ timeout: 10000 });

    // Verify artisan cannot edit another workshop's product (prod-noor belongs to Kaiserbagh, Rukhsana owns Nazaakat)
    const unauthPatch = await page.request.patch("/api/artisan/products/prod-noor", {
      data: { stockQty: 999 },
    });
    expect(unauthPatch.status()).toBe(403);

    // Enter as Buyer & verify distributed order survives reload
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/demo");
    await page.getByRole("button", { name: /Enter as Buyer/i }).click();
    await expect(page).toHaveURL(/\/buyer/);
    await page.goto("/buyer/orders/ord-whl-60-live");
    await expect(page.getByText(/Distributed workshop progress/i)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/60 ordered/i)).toBeVisible();
    await page.screenshot({ path: "docs/screenshots/08-buyer-distributed-order.png" });
  });
});
