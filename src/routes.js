// /admin (and anything under it) is the admin console; everything else is the site.
export const isAdminPath = (pathname) => pathname === "/admin" || pathname.startsWith("/admin/");

// /apps/<slug>/privacy | support | delete-account: the pages each restaurant's
// loyalty app links to from the App Store and Google Play.
export const APP_PAGES = ["privacy", "support", "delete-account"];
export function appPage(pathname) {
  const m = /^\/apps\/([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z-]+)\/?$/.exec(pathname || "");
  return m && APP_PAGES.includes(m[2]) ? { slug: m[1], page: m[2] } : null;
}
