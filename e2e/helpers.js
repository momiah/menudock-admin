// Shared admin-journey helpers: the emulators' database and logins (Admin SDK from the
// restaurant-site checkout), reseeding, and signing in to the console.
const path = require("path");
const { expect } = require("@playwright/test");
const { siteDir } = require("./site");

const PROJECT = "demo-menudock";
process.env.GCLOUD_PROJECT = PROJECT;
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";

const admin = require(path.join(siteDir, "functions", "node_modules", "firebase-admin"));
const { ADMIN, OWNER, seedEmulators } = require(path.join(siteDir, "functions", "scripts", "seedEmulators"));

const app = admin.apps.find((a) => a.name === "admin-e2e") || admin.initializeApp({ projectId: PROJECT }, "admin-e2e");
const db = app.firestore();
const auth = app.auth();
const PAYMENTS = `http://127.0.0.1:5001/${PROJECT}/us-central1/payments`;

const reseed = () => seedEmulators({ reset: true, app });

async function signIn(page, { email, password }) {
  await page.goto("/admin");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function signInAsAdmin(page) {
  await signIn(page, ADMIN);
  await expect(page.getByText("Onboarded clients")).toBeVisible();
}

/** Opens a restaurant's page from the list. */
async function openRestaurant(page, name) {
  await page.getByRole("button", { name: new RegExp(name) }).first().click();
  await expect(page.getByRole("heading", { name: "Taking orders" })).toBeVisible();
}

/** Password-reset emails the Auth emulator has "sent" to this address. */
async function resetCodesFor(email) {
  const res = await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/oobCodes`);
  const { oobCodes = [] } = await res.json();
  return oobCodes.filter((c) => c.email === email && c.requestType === "PASSWORD_RESET");
}

module.exports = { ADMIN, OWNER, PAYMENTS, auth, db, openRestaurant, reseed, resetCodesFor, signIn, signInAsAdmin };
