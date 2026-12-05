// A restaurant's page in the admin console: Taking orders, Fees, Stripe and Owner login.
const { test, expect } = require("@playwright/test");
const { PAYMENTS, db, openRestaurant, reseed, signInAsAdmin } = require("../helpers");

const NEW = "new-kitchen"; // onboarded, not live, no Stripe account yet

test.beforeEach(async () => {
  await reseed();
  await db.doc(`restaurants/${NEW}`).set({
    name: "New Kitchen", slug: NEW, status: "pending", contact: { email: "hello@new-kitchen.test" },
    billing: { platformFeePercent: 5, monthlyRetainer: 0, setupFee: 0 },
    payments: { provider: "stripe-connect", stripeAccountId: "", shippingRateId: "" },
  });
});

const status = async (id) => (await db.doc(`restaurants/${id}`).get()).get("status");

test("Go live and Pause, each with a confirm step that can be cancelled", async ({ page }) => {
  await signInAsAdmin(page);
  await openRestaurant(page, "New Kitchen");

  // Cancel the confirm: nothing changes.
  page.once("dialog", (d) => { expect(d.message()).toMatch(/Take New Kitchen live\?.*Stripe account isn't ready yet/s); d.dismiss(); });
  await page.getByRole("button", { name: "Go live" }).click();
  await expect(page.getByRole("button", { name: "Go live" })).toBeVisible();
  expect(await status(NEW)).toBe("pending");

  // Accept: live.
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Go live" }).click();
  await expect(page.getByRole("status")).toHaveText("New Kitchen is live.");
  await expect(page.getByRole("button", { name: "Pause orders" })).toBeVisible();
  expect(await status(NEW)).toBe("active");

  // Pause, cancelled then accepted.
  page.once("dialog", (d) => { expect(d.message()).toMatch(/Pause New Kitchen\?/); d.dismiss(); });
  await page.getByRole("button", { name: "Pause orders" }).click();
  expect(await status(NEW)).toBe("active");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Pause orders" }).click();
  await expect(page.getByRole("status")).toHaveText("New Kitchen is paused.");
  expect(await status(NEW)).toBe("paused");
});

test("set fees, then 'Stripe costs only'", async ({ page }) => {
  await signInAsAdmin(page);
  await openRestaurant(page, "New Kitchen");
  await expect(page.getByText("Stripe costs (1.75% + 20p per order) are always passed on.")).toBeVisible();

  await page.getByLabel("MenuDock fee (% of food)").fill("7.5");
  await page.getByLabel("Monthly fee (£)").fill("49");
  await page.getByRole("button", { name: "Save fees" }).click();
  await expect(page.getByRole("status")).toHaveText("Fees saved. They apply to new orders.");
  expect((await db.doc(`restaurants/${NEW}`).get()).get("billing")).toMatchObject({ platformFeePercent: 7.5, monthlyRetainer: 49, setupFee: 0 });

  await page.getByLabel("MenuDock fee (% of food)").fill("31");
  await expect(page.getByText("MenuDock fee must be between 0 and 30%.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save fees" })).toBeDisabled();

  await page.getByRole("button", { name: "Stripe costs only" }).click();
  await page.getByRole("button", { name: "Save fees" }).click();
  await expect(page.getByRole("status")).toHaveText("Fees saved. They apply to new orders.");
  expect((await db.doc(`restaurants/${NEW}`).get()).get("billing")).toMatchObject({ platformFeePercent: 0, monthlyRetainer: 0, setupFee: 0 });
});

test("Create Stripe account → copy the link → owner finishes → Check Stripe → ready", async ({ page, context }) => {
  await signInAsAdmin(page);
  await openRestaurant(page, "New Kitchen");
  await expect(page.getByTestId("stripe-status")).toHaveText("Not set up yet");

  await page.getByRole("button", { name: "Create Stripe account" }).click();
  const linkBox = page.getByLabel("Owner's Stripe link");
  await expect(linkBox).toHaveValue(new RegExp(`^${PAYMENTS}/stripe-onboarding\\?r=${NEW}&t=[0-9a-f]{48}$`));
  const link = await linkBox.inputValue();
  await expect(page.getByTestId("stripe-status")).toHaveText(/Waiting for the owner to finish \(2 details still needed\)/);

  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await page.screenshot({ path: "test-results/admin-stripe-link.png" });

  // Check Stripe before the owner has finished: not ready.
  await page.getByRole("button", { name: "Check Stripe" }).click();
  await expect(page.getByRole("status")).toHaveText("Not ready yet: the owner still needs to finish with Stripe.");

  // A wrong token is refused on both owner pages.
  const owner = await context.newPage();
  const token = new URL(link).searchParams.get("t");
  for (const p of ["stripe-onboarding", "stripe-onboarding-done"]) {
    expect((await owner.goto(`${PAYMENTS}/${p}?r=${NEW}&t=${"f".repeat(48)}`)).status()).toBe(404);
    await expect(owner.getByRole("heading", { name: "Link not recognised" })).toBeVisible();
  }
  // The right token, before finishing: "Nearly there". Then the owner opens the link
  // and finishes with (fake) Stripe: "You're all set".
  await owner.goto(`${PAYMENTS}/stripe-onboarding-done?r=${NEW}&t=${token}`);
  await expect(owner.getByRole("heading", { name: "Nearly there" })).toBeVisible();
  await owner.goto(link);
  await expect(owner.getByRole("heading", { name: "You're all set" })).toBeVisible();
  await owner.close();

  // Check Stripe: ready, and orders now pay into the account.
  await page.getByRole("button", { name: "Check Stripe" }).click();
  await expect(page.getByRole("status")).toHaveText("Stripe is ready. Orders now pay into their account.");
  await expect(page.getByTestId("stripe-status")).toHaveText(/^Ready: orders pay into acct_fake_/);
  expect((await db.doc(`restaurants/${NEW}`).get()).get("payments")).toMatchObject({ stripeAccountId: expect.stringMatching(/^acct_fake_/), stripeLivemode: false });
  await page.screenshot({ path: "test-results/admin-stripe-ready.png" });
});

test("Create login shows a temporary password once", async ({ page }) => {
  await signInAsAdmin(page);
  await openRestaurant(page, "New Kitchen");
  await page.getByLabel("Owner's email").fill("chef@new-kitchen.test");
  await page.getByRole("button", { name: "Create login" }).click();

  const box = page.getByTestId("owner-login");
  await expect(box).toContainText("Sign in on the tablet with chef@new-kitchen.test and password");
  const password = (await box.locator("b.mono").textContent()).trim();
  expect(password).toMatch(/^[A-Za-z2-9]{4}-[A-Za-z2-9]{4}-[A-Za-z2-9]{4}$/);
  await expect(box).toContainText("It won't be shown again.");
  await expect(page.locator(".card-row", { hasText: "chef@new-kitchen.test" })).toBeVisible();
  await page.screenshot({ path: "test-results/admin-owner-login.png" });

  // Shown once: after a reload it's gone, and asking again doesn't reveal it.
  await page.reload();
  await openRestaurant(page, "New Kitchen");
  await expect(page.getByText(password)).toHaveCount(0);
  await page.getByLabel("Owner's email").fill("chef@new-kitchen.test");
  await page.getByRole("button", { name: "Create login" }).click();
  await expect(page.getByTestId("owner-login")).toHaveText("chef@new-kitchen.test already had a login. It's now linked to New Kitchen, and its password hasn't changed.");

  // The temporary password really signs in (as the tablet would).
  const res = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "chef@new-kitchen.test", password, returnSecureToken: true }),
  });
  expect(res.status).toBe(200);
});
