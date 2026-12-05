// Serves the e2e build of the admin console (build-e2e/) as a single-page app on PORT
// (default 3001): / is the public site, /admin the console.
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "build-e2e");
const port = Number(process.env.PORT || 3001);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon" };

if (!fs.existsSync(path.join(root, "index.html"))) {
  console.error("No build-e2e/: run `npm --prefix e2e run build-site` first.");
  process.exit(1);
}
http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = path.normalize(path.join(root, urlPath));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, "index.html");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`admin e2e on http://localhost:${port}`));
