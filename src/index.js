import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import Site from "./site/Site";
import AppPages from "./apps/AppPages";
import { appPage, isAdminPath } from "./routes";

// One site: the public MenuDock website at /, the admin console at /admin, and each
// restaurant app's privacy / support / account-deletion pages at /apps/<slug>/...
// The console (and Firebase Auth) loads only on /admin.
const AdminRoot = lazy(() => import("./AdminRoot"));

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {appPage(window.location.pathname) ? (
      <AppPages {...appPage(window.location.pathname)} />
    ) : isAdminPath(window.location.pathname) ? (
      <Suspense fallback={<div className="login"><div className="spinner" /></div>}>
        <AdminRoot />
      </Suspense>
    ) : (
      <Site />
    )}
  </React.StrictMode>
);
