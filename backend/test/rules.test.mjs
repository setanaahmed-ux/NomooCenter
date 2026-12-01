// Security-rules tests: run against the Firestore emulator via `npm test`.
// The website talks to Firestore directly, so these rules ARE the security.
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, serverTimestamp, writeBatch, Timestamp } from "firebase/firestore";

const env = await initializeTestEnvironment({
  projectId: "demo-nomoo",
  firestore: { rules: readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 },
});
await env.clearFirestore();

// Seed with rules disabled: an admin, an instructor, two members, a session.
await env.withSecurityRulesDisabled(async (ctx) => {
  const d = ctx.firestore();
  const u = (role, name) => ({ name, avatarUrl: null, role, createdAt: Timestamp.now() });
  await setDoc(doc(d, "users/admin"), u("ADMIN", "Admin"));
  await setDoc(doc(d, "users/teacher"), u("INSTRUCTOR", "Teacher"));
  await setDoc(doc(d, "users/mia"), u("MEMBER", "Mia"));
  await setDoc(doc(d, "users/bob"), u("MEMBER", "Bob"));
  await setDoc(doc(d, "users/mia/private/contact"), { email: "mia@test.dev" });
  await setDoc(doc(d, "liveSessions/s1"), { title: "Q&A", status: "SCHEDULED", start: Timestamp.now(), end: Timestamp.now() });
  await setDoc(doc(d, "liveSessions/s1/private/link"), { meetLink: "https://meet.google.com/abc" });
  await setDoc(doc(d, "liveSessions/s2"), { title: "Old", status: "CANCELLED", start: Timestamp.now(), end: Timestamp.now() });
  await setDoc(doc(d, "courses/c1"), { title: "AI", lessonCount: 0 });
});

const as = (uid) => env.authenticatedContext(uid).firestore();
const guest = env.unauthenticatedContext().firestore();
const author = (id, name, role = "MEMBER") => ({ id, name, avatarUrl: null, role });

let passed = 0;
async function check(name, fn) { await fn(); passed++; console.log(`  ✓ ${name}`); }
console.log("Firestore rules");

await check("new user can create own profile only as MEMBER", async () => {
  const d = as("newbie");
  await assertFails(setDoc(doc(d, "users/newbie"), { name: "N", avatarUrl: null, role: "ADMIN", createdAt: serverTimestamp() }));
  await assertFails(setDoc(doc(d, "users/someoneelse"), { name: "N", avatarUrl: null, role: "MEMBER", createdAt: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(d, "users/newbie"), { name: "N", avatarUrl: null, role: "MEMBER", createdAt: serverTimestamp() }));
});

await check("members cannot promote themselves; admins can set roles", async () => {
  await assertFails(updateDoc(doc(as("mia"), "users/mia"), { role: "ADMIN" }));
  await assertSucceeds(updateDoc(doc(as("mia"), "users/mia"), { name: "Mia K" }));
  await assertFails(updateDoc(doc(as("teacher"), "users/bob"), { role: "INSTRUCTOR" }));
  await assertSucceeds(updateDoc(doc(as("admin"), "users/bob"), { role: "INSTRUCTOR" }));
  await assertSucceeds(updateDoc(doc(as("admin"), "users/bob"), { role: "MEMBER" }));
  await assertFails(updateDoc(doc(as("admin"), "users/bob"), { name: "Hacked" }));
});

await check("emails are private; profiles need sign-in", async () => {
  await assertFails(getDoc(doc(as("bob"), "users/mia/private/contact")));
  await assertSucceeds(getDoc(doc(as("mia"), "users/mia/private/contact")));
  await assertSucceeds(getDoc(doc(as("admin"), "users/mia/private/contact")));
  await assertFails(getDoc(doc(guest, "users/mia")));
});

await check("progress is private to the learner", async () => {
  await assertSucceeds(setDoc(doc(as("bob"), "users/bob/progress/c1"), { done: { l1: true } }));
  await assertFails(getDoc(doc(as("mia"), "users/bob/progress/c1")));
  await assertFails(setDoc(doc(as("mia"), "users/bob/progress/c1"), { done: {} }));
});

let postId;
await check("posts: must be signed in, real author, no impersonation", async () => {
  await assertFails(addDoc(collection(guest, "posts"), { author: author("x", "X"), body: "hi", createdAt: serverTimestamp() }));
  await assertFails(addDoc(collection(as("bob"), "posts"), { author: author("mia", "Mia K"), body: "fake", createdAt: serverTimestamp() }));
  await assertFails(addDoc(collection(as("bob"), "posts"), { author: author("bob", "Bob", "ADMIN"), body: "fake role", createdAt: serverTimestamp() }));
  await assertFails(addDoc(collection(as("bob"), "posts"), { author: author("bob", "Bob"), body: "", createdAt: serverTimestamp() }));
  const ref = await assertSucceeds(addDoc(collection(as("bob"), "posts"), { author: author("bob", "Bob"), body: "Hello", createdAt: serverTimestamp() }));
  postId = ref.id;
  await assertSucceeds(getDoc(doc(guest, `posts/${postId}`)));
  await assertFails(updateDoc(doc(as("bob"), `posts/${postId}`), { body: "edited" }));
});

await check("comments + deletion rights", async () => {
  const c = await assertSucceeds(addDoc(collection(as("mia"), `posts/${postId}/comments`), { author: author("mia", "Mia K"), body: "Nice", createdAt: serverTimestamp() }));
  await assertFails(deleteDoc(doc(as("teacher"), `posts/${postId}/comments/${c.id}`)));
  // Post author deletes the post together with others' comments.
  const bob = as("bob");
  const b = writeBatch(bob);
  b.delete(doc(bob, `posts/${postId}/comments/${c.id}`));
  b.delete(doc(bob, `posts/${postId}`));
  await assertSucceeds(b.commit());
});

await check("courses: public read, staff write", async () => {
  await assertSucceeds(getDoc(doc(guest, "courses/c1")));
  await assertFails(setDoc(doc(as("bob"), "courses/c2"), { title: "x" }));
  await assertFails(setDoc(doc(as("bob"), "courses/c1/lessons/l1"), { title: "x" }));
  await assertSucceeds(setDoc(doc(as("teacher"), "courses/c1/lessons/l1"), { title: "Intro", order: 0 }));
  await assertSucceeds(getDoc(doc(guest, "courses/c1/lessons/l1")));
});

await check("site content: public read, admin-only write", async () => {
  await assertFails(setDoc(doc(as("teacher"), "site/config"), { photos: [] }));
  await assertSucceeds(setDoc(doc(as("admin"), "site/config"), { photos: [] }));
  await assertSucceeds(getDoc(doc(guest, "site/config")));
});

await check("live: Meet link only after registering", async () => {
  await assertFails(getDoc(doc(as("mia"), "liveSessions/s1/private/link")));
  await assertFails(setDoc(doc(as("mia"), "liveSessions/s1/registrations/bob"), { name: "Bob", createdAt: serverTimestamp() }));
  await assertFails(setDoc(doc(as("mia"), "liveSessions/s1/registrations/mia"), { name: "Someone", createdAt: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(as("mia"), "liveSessions/s1/registrations/mia"), { name: "Mia K", createdAt: serverTimestamp() }));
  await assertSucceeds(getDoc(doc(as("mia"), "liveSessions/s1/private/link")));
  await assertFails(getDoc(doc(as("bob"), "liveSessions/s1/registrations/mia")));
  await assertSucceeds(getDoc(doc(as("teacher"), "liveSessions/s1/registrations/mia")));
  await assertFails(setDoc(doc(as("bob"), "liveSessions/s2/registrations/bob"), { name: "Bob", createdAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(as("mia"), "liveSessions/s1"), { title: "x" }));
  await assertSucceeds(updateDoc(doc(as("teacher"), "liveSessions/s1"), { status: "CANCELLED" }));
});

await env.cleanup();
console.log(`All ${passed} rule checks passed.\n`);
