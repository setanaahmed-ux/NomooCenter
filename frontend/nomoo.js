// NOMOO client library — sign-in + API calls for any page on the site.
//
// Use it from any HTML page:
//   <script type="module" src="/nomoo.js"></script>
// then, in your own scripts:
//   nomoo.onUser(({ user }) => { ... });          // user = profile or null
//   await nomoo.signIn(email, password);
//   const { posts } = await nomoo.api("/community/posts");
//   await nomoo.api("/community/posts", { method: "POST", body: { body: "Hi!" } });
// It's also an ES module: import { nomoo } from "/nomoo.js";

import { firebaseApp } from "./firebase-init.js";
import {
  getAuth,
  connectAuthEmulator,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as fbSignOut,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

const auth = getAuth(firebaseApp);

// When the site is served by the local Firebase emulator, sign-ins go to the
// emulator too (test accounts, no real emails sent).
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
if (isLocal) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

let currentProfile = null;
const listeners = new Set();

function emit() {
  const state = { user: currentProfile, firebaseUser: auth.currentUser };
  listeners.forEach((cb) => cb(state));
  document.dispatchEvent(new CustomEvent("nomoo:user", { detail: state }));
}

async function loadProfile() {
  currentProfile = auth.currentUser ? (await api("/me")).user : null;
  emit();
  return currentProfile;
}

onAuthStateChanged(auth, () => {
  loadProfile().catch((err) => {
    console.error("NOMOO: could not load profile", err);
    currentProfile = null;
    emit();
  });
});

// Calls the NOMOO API with the signed-in user's token. Throws an Error with a
// readable message if the request fails.
export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth.currentUser) headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fieldErrors = data.details?.fieldErrors
      ? Object.entries(data.details.fieldErrors).map(([f, m]) => `${f}: ${m.join(", ")}`).join("; ")
      : "";
    const err = new Error([data.error || `Request failed (${res.status})`, fieldErrors].filter(Boolean).join(" — "));
    err.status = res.status;
    throw err;
  }
  return data;
}

function friendlyAuthError(err) {
  const map = {
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/weak-password": "Please use a password of at least 6 characters.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/user-not-found": "Wrong email or password.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/popup-closed-by-user": "The sign-in window was closed.",
  };
  return new Error(map[err.code] || err.message);
}

async function wrap(fn) {
  try {
    return await fn();
  } catch (err) {
    throw err.code?.startsWith("auth/") ? friendlyAuthError(err) : err;
  }
}

export const nomoo = {
  auth,
  api,

  get user() {
    return currentProfile;
  },

  // cb({ user, firebaseUser }) runs now-ish and on every sign-in/out.
  onUser(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  signUp: (name, email, password) =>
    wrap(async () => {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });
      await api("/me", { method: "PATCH", body: { name } }).catch(() => undefined);
      sendEmailVerification(user).catch(() => undefined);
      return loadProfile();
    }),

  signIn: (email, password) => wrap(() => signInWithEmailAndPassword(auth, email, password)),

  signInWithGoogle: () => wrap(() => signInWithPopup(auth, new GoogleAuthProvider())),

  resetPassword: (email) => wrap(() => sendPasswordResetEmail(auth, email)),

  signOut: () => fbSignOut(auth),

  refreshUser: loadProfile,
};

window.nomoo = nomoo;
