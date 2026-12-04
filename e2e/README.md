# Admin console journeys (Playwright)

The admin console and the public site in a real browser, against the Firebase
emulators (`demo-menudock`) and the fake Stripe from **momiah/restaurant-site**. That
repo holds the emulators, security rules, functions and seed. Nothing here touches
production or real Stripe.

## Run them

1. Check out momiah/restaurant-site next to this repo (`../restaurant-site`), or set `MENUDOCK_SITE_DIR`.
2. Install once:
   - here: `npm install --package-lock=false` and `npm --prefix e2e ci`
   - in restaurant-site: `npm --prefix functions ci` and `npm --prefix e2e ci`
3. Run: `npm --prefix e2e run journeys`. It builds the console for the emulators, starts the seeded emulators and runs the tests.

The seed creates `admin@menudock.test` (admin) and `owner@demo.test` (owner of `demo`);
it prints their emulator-only passwords.

## What's covered

| File | Journeys |
|---|---|
| `login.spec.js` | Admin signs in; wrong password; forgot password sends a reset email; an owner is refused; an `admins/{uid}` record without the claim is refused. |
| `onboard.spec.js` | Onboard a restaurant (record, menu, not live); refuse an existing slug without touching it. |
| `restaurant.spec.js` | Go live / Pause with the confirm step (cancel and accept); fees and "Stripe costs only"; Create Stripe account → copy link → wrong token refused → owner finishes → Check Stripe → ready; Create login shows a temporary password once, and it signs in. |
| `leads.spec.js` | "Book a demo" on the public site → appears under Leads. |
