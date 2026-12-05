// Loaded only by the admin pages, so users never download Firebase Auth.
import { getAuth, signInWithEmailAndPassword, signOut as fbSignOut, onAuthStateChanged, connectAuthEmulator } from "firebase/auth";
import { app, ADMIN_UID, useEmulators } from "./firebase.js";

export const auth = getAuth(app);
if (useEmulators) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

/** Resolves with the current user once Firebase has restored the session (or null). */
export function currentUser() {
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, (u) => { stop(); resolve(u); });
  });
}

export const isAdmin = (user) => !!user && !!ADMIN_UID && user.uid === ADMIN_UID;

export async function signIn(email, password) {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    if (!isAdmin(user)) {
      await fbSignOut(auth);
      return { ok: false, error: "This account is not allowed to manage codeChapters." };
    }
    return { ok: true, user };
  } catch (e) {
    const code = e?.code || "";
    if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code))
      return { ok: false, error: "Wrong email or password." };
    if (code === "auth/too-many-requests") return { ok: false, error: "Too many attempts. Try again in a few minutes." };
    if (code === "auth/network-request-failed") return { ok: false, error: "Network error. Check your connection." };
    return { ok: false, error: "Sign in failed (" + (code || e.message) + ")." };
  }
}

export const signOut = () => fbSignOut(auth);
