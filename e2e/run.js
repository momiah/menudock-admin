// npm run journeys: start restaurant-site's seeded emulators (Auth, Firestore, Storage,
// Functions with the fake Stripe) and run these journeys inside them. The emulators,
// security rules, functions and seed live in momiah/restaurant-site; point
// MENUDOCK_SITE_DIR at a checkout of it (default: ../restaurant-site next to this repo,
// or ./restaurant-site inside it, which is where CI checks it out).
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { siteDir } = require("./site");

const script = path.join(siteDir, "scripts", "emulators.sh");
if (!fs.existsSync(script)) {
  console.error(`No ${script}. Check out momiah/restaurant-site (with scripts/emulators.sh) and set MENUDOCK_SITE_DIR.`);
  process.exit(1);
}
const args = process.argv.slice(2).map((a) => JSON.stringify(a)).join(" ");
const result = spawnSync(script, ["exec", `npm --prefix ${JSON.stringify(__dirname)} test -- ${args}`], { stdio: "inherit" });
process.exit(result.status ?? 1);
