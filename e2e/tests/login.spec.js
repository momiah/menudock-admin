// Signing in to the admin console, forgot password, and who is let in.
const { test, expect } = require("@playwright/test");
const { ADMIN, OWNER, auth, db, reseed, resetCodesFor, signIn, signInAsAdmin } = require("../helpers");

test.beforeEach(reseed);

test("a MenuDock admin signs in and sees the restaurants", async ({ page }) => {
  await signInAsAdmin(page);
  await expect(page.getByRole("button", { name: /MenuDock Demo Kitchen/ })).toBeVisible();
  await page.screenshot({ path: "test-results/admin-restaurants.png" });
});

test("a wrong password is refused", async ({ page }) => {
  await signIn(page, { email: ADMIN.email, password: "not-the-password" });
  await expect(page.getByText("Incorrect email or password.")).toBeVisible();
  await expect(page.getByText("Onboarded clients")).toHaveCount(0);
});

test("forgot password sends a reset email", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("button", { name: "Forgot password?" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect.poll(async () => (await resetCodesFor(ADMIN.email)).length).toBe(1);
  await page.getByRole("button", { name: "Back to sign in" }).click();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("a restaurant owner's login is refused by the console", async ({ page }) => {
  await signIn(page, OWNER);
  await expect(page.getByText("This account isn't a MenuDock admin.")).toBeVisible();
  await expect(page.getByText("Onboarded clients")).toHaveCount(0);
});

test("an admins/{uid} record without the admin claim is refused (rules and functions need the claim)", async ({ page }) => {
  // The console used to accept an admins/{uid} document as well as the claim, but the
  // security rules and the admin functions accept only the claim, so such a user got
  // in and then every action failed.
  const owner = await auth.getUserByEmail(OWNER.email);
  await db.doc(`admins/${owner.uid}`).set({ email: OWNER.email });
  await signIn(page, OWNER);
  await expect(page.getByText("This account isn't a MenuDock admin.")).toBeVisible();
  await expect(page.getByText("Onboarded clients")).toHaveCount(0);
});
