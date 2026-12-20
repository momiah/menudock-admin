import React, { useEffect, useState } from "react";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../firebase";
import "../site/site.css";
import "./apps.css";
import { LAST_UPDATED, MANUAL_DELETION_DAYS, MENUDOCK, ORDER_RECORD_YEARS, TRANSFER_MECHANISM, restaurantFacts } from "./legal";

// The pages a restaurant's loyalty app links to from the App Store and Google Play:
// privacy policy, support, and how to delete an account (Google Play needs a web
// page for that). One set per restaurant, from its MenuDock record, so adding a
// restaurant needs no code.
export default function AppPages({ slug, page }) {
  const [state, setState] = useState({ loading: true, r: null });

  useEffect(() => {
    let alive = true;
    getDocs(query(collection(db, "restaurants"), where("slug", "==", slug), limit(1)))
      .then((snap) => alive && setState({ loading: false, r: snap.empty ? null : restaurantFacts(snap.docs[0].data()) }))
      .catch(() => alive && setState({ loading: false, r: null }));
    return () => { alive = false; };
  }, [slug]);

  useEffect(() => {
    if (state.r) document.title = `${state.r.name} app · ${TITLES[page]}`;
  }, [state.r, page]);

  if (state.loading) return <div className="login"><div className="spinner" /></div>;
  if (!state.r) {
    return (
      <Shell>
        <h1>Page not found</h1>
        <p>We couldn't find that restaurant's app.</p>
      </Shell>
    );
  }
  const r = state.r;
  const Page = { privacy: Privacy, support: Support, "delete-account": DeleteAccount }[page];
  return (
    <Shell r={r} page={page}>
      <Page r={r} />
    </Shell>
  );
}

const TITLES = { privacy: "Privacy policy", support: "Help", "delete-account": "Delete your account" };
const base = (r) => `/apps/${r.slug}`;

function Shell({ r, page, children }) {
  return (
    <div className="site app-page">
      <header className="app-head">
        <div className="wrap app-head-row">
          {r?.logoUrl ? <img src={r.logoUrl} alt={r.name} className="app-logo" /> : <strong>{r?.name}</strong>}
          {r && (
            <nav className="app-links" aria-label="App pages">
              {Object.entries(TITLES).map(([id, label]) => (
                <a key={id} href={`${base(r)}/${id}`} aria-current={id === page ? "page" : undefined}>{label}</a>
              ))}
            </nav>
          )}
        </div>
      </header>
      <main className="wrap app-body">{children}</main>
      <footer className="foot">
        <div className="wrap foot-row"><span>The {r?.name || "restaurant"} app runs on {MENUDOCK.name}.</span></div>
      </footer>
    </div>
  );
}

const Contact = ({ r }) =>
  r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : r.phone ? <a href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a> : <span>the restaurant</span>;

function Privacy({ r }) {
  return (
    <article className="legal">
      <h1>Privacy policy: {r.name} app</h1>
      <p className="muted">Last updated: {LAST_UPDATED}</p>
      <p>This policy explains how your personal information is used when you use the <strong>{r.name}</strong> app.</p>

      <h2>Who we are</h2>
      <p>
        The app is provided by <strong>{r.legalName}</strong>{r.address ? `, ${r.address}` : ""} ("{r.name}", "we", "us").
        We are the controller of your personal information. The app runs on <strong>{MENUDOCK.name}</strong> ({MENUDOCK.legalName},{" "}
        {MENUDOCK.address}), which provides the app, the ordering system and the servers it uses on our behalf, under a data
        processing agreement. Questions, or to use any of your rights: <Contact r={r} />.
      </p>

      <h2>What we collect</h2>
      <table className="legal-table">
        <thead><tr><th>Information</th><th>When</th><th>Why</th><th>Legal basis</th></tr></thead>
        <tbody>
          <tr><td>Name and email address</td><td>When you create an account</td><td>To run your account and loyalty membership, and send account emails (such as verifying your email)</td><td>Contract</td></tr>
          <tr><td>Password</td><td>When you create an account</td><td>To sign you in. It's stored by Google Firebase Authentication in a form we can't read</td><td>Contract</td></tr>
          <tr><td>Phone number</td><td>When you place an order</td><td>So we can contact you about your order</td><td>Contract</td></tr>
          <tr><td>Your orders (items, total, time, status)</td><td>When you order</td><td>To prepare your order, show its progress and your order history, and keep business records</td><td>Contract; legal obligation</td></tr>
          <tr><td>Loyalty points and points history</td><td>When a paid order earns points</td><td>To run the loyalty scheme</td><td>Contract</td></tr>
          <tr><td>An account identifier</td><td>When you create an account</td><td>To link your orders and points to you</td><td>Contract</td></tr>
        </tbody>
      </table>
      <p>We don't collect your location, contacts or photos. We don't use advertising or analytics tools, and we don't track you across other apps or websites.</p>
      <p>
        <strong>Payments.</strong> When you pay, you enter your card details on a secure page run by <strong>Stripe</strong>. We never see or
        store your card number. Stripe processes your payment under its own <a href="https://stripe.com/privacy">privacy policy</a>,
        tells us whether the payment succeeded, and gives us the name and email used so we can match the order to you.
      </p>
      <p>If you order on our website with the same email address, points for those orders are added to your app account once your email is verified.</p>

      <h2>Who we share it with</h2>
      <ul>
        <li><strong>{MENUDOCK.name}</strong>, which runs the app and ordering system for us.</li>
        <li><strong>Google (Firebase)</strong>, which hosts the database, sign-in and servers {MENUDOCK.name} uses.</li>
        <li><strong>Stripe</strong>, for payments.</li>
      </ul>
      <p>We don't sell your information or share it for advertising. We may disclose information if the law requires us to.</p>
      <p>Google's servers for this app are in the United States, and Stripe is a US company. Transfers are protected by {TRANSFER_MECHANISM}.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li><strong>Your account and points:</strong> until you delete your account.</li>
        <li><strong>Orders:</strong> we keep order records (what was ordered, the amount and the date) for {ORDER_RECORD_YEARS} years for tax and accounting. When you delete your account, we remove your name, phone number and any notes from them.</li>
        <li><strong>Payment records</strong> are kept by Stripe under its own policy.</li>
      </ul>

      <h2>Deleting your account</h2>
      <p>
        In the app: <strong>My Account → Delete account</strong>. This immediately deletes your {r.name} account, points and points history, and
        removes your name and phone number from your past orders. If you also use another restaurant's app that runs on {MENUDOCK.name}, your
        login is kept for that app; otherwise it's deleted too. No longer have the app? See <a href={`${base(r)}/delete-account`}>Delete your account</a>.
      </p>

      <h2>Your rights</h2>
      <p>
        Under UK data protection law you can ask us to access, correct or delete your information, restrict or object to how we use it, and
        receive it in a portable form. Contact <Contact r={r} />. You can also complain to the Information Commissioner's Office
        (<a href="https://ico.org.uk">ico.org.uk</a>, 0303 123 1113).
      </p>

      <h2>Children</h2>
      <p>The app isn't intended for children under 13.</p>

      <h2>Changes</h2>
      <p>If we change this policy we'll update it here and change the date at the top.</p>
    </article>
  );
}

function Support({ r }) {
  return (
    <article className="legal">
      <h1>{r.name} app: help</h1>
      <p>
        <strong>{r.name}</strong>{r.address ? `, ${r.address}` : ""}
        <br />
        {r.phone && <>Phone: <a href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a><br /></>}
        {r.email && <>Email: <a href={`mailto:${r.email}`}>{r.email}</a><br /></>}
        {r.instagram && <>Instagram: <a href={`https://instagram.com/${r.instagram}`}>@{r.instagram}</a></>}
      </p>

      <h2>Your order</h2>
      <ul>
        <li><strong>Something wrong with an order?</strong> Contact us and give your order number (it's on the order screen, e.g. #1004).</li>
        <li><strong>Paid but no order showing?</strong> Payments are confirmed within a few seconds. Open <em>My orders</em> in the app. If it's still not there after a minute, contact us. You won't be charged twice.</li>
      </ul>

      <h2>Points</h2>
      <ul>
        <li>You earn {r.pointsPerPound === 1 ? "1 point" : `${r.pointsPerPound} points`} per £1 on every paid order, not counting delivery.</li>
        <li>Ordered on our website? Use the same email and verify it in the app, and the points are added to your account.</li>
        <li>Points not showing? Check your email is verified: there's a banner in My Account until it is.</li>
      </ul>

      <h2>Your account</h2>
      <ul>
        <li><strong>Can't sign in?</strong> Contact us at <Contact r={r} />.</li>
        <li><strong>Delete your account:</strong> in the app, My Account → Delete account, or see <a href={`${base(r)}/delete-account`}>Delete your account</a>.</li>
      </ul>
      <p><a href={`${base(r)}/privacy`}>Privacy policy</a></p>
    </article>
  );
}

function DeleteAccount({ r }) {
  return (
    <article className="legal">
      <h1>Delete your {r.name} account</h1>
      <h2>In the app (quickest)</h2>
      <p>Open the {r.name} app → menu → <strong>My Account</strong> → <strong>Delete account</strong>, then enter your password. Your account is deleted straight away.</p>
      <h2>Without the app</h2>
      <p>
        {r.email ? (
          <>Email <a href={`mailto:${r.email}?subject=${encodeURIComponent("Delete my account")}`}>{r.email}</a> from the email address on your account with the subject "Delete my account".</>
        ) : (
          <>Contact us on <Contact r={r} /> from the phone or email on your account.</>
        )}{" "}
        We'll delete it within {MANUAL_DELETION_DAYS} days and confirm to you when it's done.
      </p>
      <h2>What's deleted</h2>
      <p>Your {r.name} account, your points and points history, and your name and phone number on your past orders.</p>
      <h2>What's kept</h2>
      <p>
        Order records (items, amount, date) without your details, for {ORDER_RECORD_YEARS} years, because the law requires us to keep business
        records. Stripe keeps its own payment records (<a href="https://stripe.com/privacy">stripe.com/privacy</a>). If you also use another
        restaurant's app on {MENUDOCK.name}, your login stays for that app.
      </p>
      <p>This can't be undone, and points can't be restored.</p>
    </article>
  );
}
