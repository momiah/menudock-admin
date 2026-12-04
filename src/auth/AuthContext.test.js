import { render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "./AuthContext";

let mockUser;
const mockGetDoc = jest.fn();
jest.mock("../firebase", () => ({ auth: {} }));
jest.mock("firebase/auth", () => ({
  onAuthStateChanged: (_auth, cb) => { cb(mockUser); return () => {}; },
  sendPasswordResetEmail: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}));
jest.mock("firebase/firestore", () => ({ doc: jest.fn(), getDoc: (...a) => mockGetDoc(...a) }));

const Who = () => {
  const { isAdmin, loading } = useAuth();
  return <div>{loading ? "loading" : isAdmin ? "admin" : "not admin"}</div>;
};
const userWithClaims = (claims) => ({ uid: "u1", getIdTokenResult: () => Promise.resolve({ claims }) });

beforeEach(() => jest.clearAllMocks());

test("the admin custom claim lets you in", async () => {
  mockUser = userWithClaims({ admin: true });
  render(<AuthProvider><Who /></AuthProvider>);
  await waitFor(() => expect(screen.getByText("admin")).toBeInTheDocument());
});

test("an admins/{uid} record without the claim does not: the rules and admin functions accept only the claim", async () => {
  mockUser = userWithClaims({});
  mockGetDoc.mockResolvedValue({ exists: () => true });
  render(<AuthProvider><Who /></AuthProvider>);
  await waitFor(() => expect(screen.getByText("not admin")).toBeInTheDocument());
});
