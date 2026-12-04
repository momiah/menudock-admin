// The public site's "Book a demo" form, and the lead appearing in the admin console.
const { test, expect } = require("@playwright/test");
const { db, reseed, signInAsAdmin } = require("../helpers");

test.beforeEach(reseed);

test("a Book a demo request appears under Leads", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("form", { has: page.getByRole("button", { name: "Book my demo" }) });
  await form.getByLabel("Your name").fill("Sam Seller");
  await form.getByLabel("Restaurant").fill("Sam's Grill");
  await form.getByLabel("Email").fill("sam@samsgrill.test");
  await form.getByLabel("Phone").fill("07700 900456");
  await form.getByLabel("Town or city").fill("Leeds");
  await form.getByLabel("Which delivery apps do you use?").fill("Just Eat");
  await form.getByRole("button", { name: "Book my demo" }).click();
  await expect(page.getByText("Thanks, we'll be in touch")).toBeVisible();

  const leads = (await db.collection("leads").get()).docs.map((d) => d.data());
  expect(leads).toEqual([expect.objectContaining({ name: "Sam Seller", restaurant: "Sam's Grill", email: "sam@samsgrill.test", status: "new", source: "website" })]);

  await signInAsAdmin(page);
  await page.getByRole("button", { name: "Leads" }).click();
  await expect(page.getByText("Sam's Grill")).toBeVisible();
  await expect(page.getByText("sam@samsgrill.test")).toBeVisible();
  await page.screenshot({ path: "test-results/admin-leads.png" });
});
