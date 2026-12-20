import { render, screen } from "@testing-library/react";
import AppPages from "./AppPages";
import { appPage } from "../routes";

let mockDocs = [];
jest.mock("../firebase", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
  collection: () => ({}),
  limit: () => ({}),
  where: (...a) => ({ where: a }),
  query: (_c, w) => w,
  getDocs: (q) => Promise.resolve({ empty: mockDocs.length === 0, docs: mockDocs.filter((d) => d.data().slug === q.where[2]) }),
}));

const TACO = {
  name: "Taco Monster",
  slug: "taco-monster",
  address: { formatted: "644 Hertford Road, Enfield, EN3 6LZ" },
  contact: { email: "", phone: "07587037206", instagram: "tacomonsteruk" },
  loyalty: { pointsPerPound: 1 },
  theme: { logoUrl: "https://example.com/logo.png" },
};
beforeEach(() => { mockDocs = [{ data: () => TACO }]; });

test("routes /apps/<slug>/<page> and nothing else", () => {
  expect(appPage("/apps/taco-monster/privacy")).toEqual({ slug: "taco-monster", page: "privacy" });
  expect(appPage("/apps/taco-monster/delete-account/")).toEqual({ slug: "taco-monster", page: "delete-account" });
  expect(appPage("/apps/taco-monster/other")).toBeNull();
  expect(appPage("/apps/../admin/privacy")).toBeNull();
  expect(appPage("/")).toBeNull();
});

test("the privacy policy names the restaurant, what's collected, Stripe and in-app deletion", async () => {
  render(<AppPages slug="taco-monster" page="privacy" />);
  expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Privacy policy: Taco Monster app");
  expect(screen.getAllByText(/644 Hertford Road/).length).toBeGreaterThan(0);
  expect(screen.getByText("Phone number")).toBeInTheDocument();
  expect(screen.getByText(/We never see or/)).toBeInTheDocument();
  expect(screen.getAllByText(/Delete account/).length).toBeGreaterThan(0);
});

test("the delete-account page works without the app, falling back to the phone when there's no email", async () => {
  render(<AppPages slug="taco-monster" page="delete-account" />);
  expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Delete your Taco Monster account");
  expect(screen.getByText("07587037206").closest("a")).toHaveAttribute("href", "tel:07587037206");
  expect(screen.getByText(/What's kept/)).toBeInTheDocument();
});

test("the support page uses the restaurant's earn rate and contacts", async () => {
  mockDocs = [{ data: () => ({ ...TACO, contact: { ...TACO.contact, email: "hello@tacomonster.co.uk" }, loyalty: { pointsPerPound: 2 } }) }];
  render(<AppPages slug="taco-monster" page="support" />);
  expect(await screen.findByText(/You earn 2 points per £1/)).toBeInTheDocument();
  expect(screen.getAllByText("hello@tacomonster.co.uk").length).toBeGreaterThan(0);
});

test("an unknown restaurant gets a not-found page", async () => {
  render(<AppPages slug="nobody" page="privacy" />);
  expect(await screen.findByText("Page not found")).toBeInTheDocument();
});
