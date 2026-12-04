// Admin authentication. The console is MenuDock-internal, so access requires an
// `admin: true` custom claim on the Firebase Auth user (set with the Admin SDK:
// restaurant-site functions/scripts/makeAdmin.js). That claim is exactly what the
// security rules and the admin functions check, so nothing else lets you in: a user
// let in some other way would see the console and then fail at every action.
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (next) => {
      setUser(next);
      if (!next) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      setLoading(true);
      let admin = false;
      try {
        const token = await next.getIdTokenResult();
        admin = token.claims.admin === true;
      } catch (e) {
        admin = false;
      }
      setIsAdmin(admin);
      setLoading(false);
    });
  }, []);

  const signIn = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const signOutUser = () => signOut(auth);
  // Firebase emails a link to choose a new password (it says nothing about
  // whether the address has an account).
  const resetPassword = (email) => sendPasswordResetEmail(auth, email);

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, signIn, signOutUser, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
