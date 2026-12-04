// Where the momiah/restaurant-site checkout is (emulators, functions and seed).
const fs = require("fs");
const path = require("path");

const candidates = [
  process.env.MENUDOCK_SITE_DIR,
  path.join(__dirname, "..", "restaurant-site"),
  path.join(__dirname, "..", "..", "restaurant-site"),
].filter(Boolean);
const siteDir = candidates.find((d) => fs.existsSync(path.join(d, "functions", "scripts", "seedEmulators.js"))) || candidates[0];

module.exports = { siteDir: path.resolve(siteDir) };
