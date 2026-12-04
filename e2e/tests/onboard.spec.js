// Onboarding a restaurant from the admin console.
const { test, expect } = require("@playwright/test");
const { db, reseed, signInAsAdmin } = require("../helpers");

test.beforeEach(reseed);

const field = (page, label) => page.locator(".drawer .field", { has: page.locator(`label:text-is("${label}")`) }).locator("input, select").first();

test("onboard a new restaurant: one record, not live yet, with its menu", async ({ page }) => {
  await signInAsAdmin(page);
  await page.getByRole("button", { name: "Onboard restaurant" }).click();
  await expect(page.getByRole("heading", { name: "Onboard a restaurant" })).toBeVisible();
  await field(page, "Restaurant name").fill("Pizza Loco");
  await field(page, "Phone").fill("020 7946 0123");
  await field(page, "Postcode").fill("E2 7DJ");
  await page.getByPlaceholder("Item name").first().fill("Margherita");
  await page.getByPlaceholder("Category").first().fill("Pizza");
  await page.getByPlaceholder("£").first().fill("8.50");
  await page.getByRole("button", { name: "Create restaurant" }).click();

  // The new restaurant's page opens, not live yet.
  await expect(page.getByRole("heading", { name: "Onboard a restaurant" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Pizza Loco" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Go live" })).toBeVisible();
  await page.screenshot({ path: "test-results/admin-onboarded.png" });
  const r = (await db.doc("restaurants/pizza-loco").get()).data();
  expect(r).toMatchObject({ slug: "pizza-loco", name: "Pizza Loco", status: "pending", billing: { platformFeePercent: 5 }, ordering: { minOrder: 0 } });
  const menu = (await db.doc("restaurants/pizza-loco/menu/pizza").get()).data();
  expect(menu).toMatchObject({ category: "Pizza", items: [{ name: "Margherita", price: 8.5, protein: [], extras: [] }] });
});

test("onboarding refuses to overwrite an existing slug", async ({ page }) => {
  const before = (await db.doc("restaurants/demo").get()).data();
  await signInAsAdmin(page);
  await page.getByRole("button", { name: "Onboard restaurant" }).click();
  await field(page, "Restaurant name").fill("Another Demo");
  await field(page, "Slug").fill("demo");
  await page.getByRole("button", { name: "Create restaurant" }).click();

  await expect(page.getByText('"demo" already exists. Open it from the list to change it, or pick a different slug.')).toBeVisible();
  await page.screenshot({ path: "test-results/admin-onboard-slug-taken.png" });
  const after = (await db.doc("restaurants/demo").get()).data();
  expect(after.name).toBe(before.name);
  expect(after.payments).toEqual(before.payments);
});
