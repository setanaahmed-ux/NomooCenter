// AI API tests (Cloud Function in the emulator). No real AI keys are used:
// we check sign-in, roles, and clear "not configured" errors.
import assert from "node:assert/strict";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const BASE = "http://127.0.0.1:5001/demo-nomoo/us-central1/api/api";
const AUTH = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1";
initializeApp({ projectId: "demo-nomoo" });
const db = getFirestore();

async function signUp(email) {
  const r = await fetch(`${AUTH}/accounts:signUp?key=fake`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: "password123", returnSecureToken: true }) });
  const d = await r.json();
  return { token: d.idToken, uid: d.localId };
}
async function call(path, { token, method = "GET", body } = {}) {
  const r = await fetch(BASE + path, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: await r.json() };
}
let passed = 0;
async function check(name, fn) { await fn(); passed++; console.log(`  ✓ ${name}`); }
console.log("AI API");

const member = await signUp(`m${Date.now()}@t.dev`);
const staff = await signUp(`s${Date.now()}@t.dev`);
await db.doc(`users/${member.uid}`).set({ name: "M", role: "MEMBER", createdAt: Timestamp.now() });
await db.doc(`users/${staff.uid}`).set({ name: "S", role: "INSTRUCTOR", createdAt: Timestamp.now() });
await db.doc("courses/c1/lessons/l1").set({ title: "Intro", body: "مرحباً", order: 0 });

await check("health reports integrations off", async () => {
  const { status, data } = await call("/health");
  assert.equal(status, 200);
  assert.deepEqual(data.integrations, { gemini: false, avatarTutor: false });
});
await check("ask requires sign-in", async () => {
  assert.equal((await call("/ai/ask", { method: "POST", body: { prompt: "hi" } })).status, 401);
});
await check("ask explains missing Gemini key", async () => {
  const r = await call("/ai/ask", { token: member.token, method: "POST", body: { prompt: "hi" } });
  assert.equal(r.status, 500);
  assert.match(r.data.error, /GEMINI_API_KEY/);
});
await check("lesson-script is staff-only", async () => {
  assert.equal((await call("/ai/lesson-script", { token: member.token, method: "POST", body: { topic: "x" } })).status, 403);
  const r = await call("/ai/lesson-script", { token: staff.token, method: "POST", body: { topic: "x" } });
  assert.match(r.data.error, /GEMINI_API_KEY/);
});
await check("avatar video: staff-only, validates lesson, explains missing D-ID key", async () => {
  assert.equal((await call("/ai/avatar", { token: member.token, method: "POST", body: { courseId: "c1", lessonId: "l1" } })).status, 403);
  assert.equal((await call("/ai/avatar", { token: staff.token, method: "POST", body: { courseId: "c1", lessonId: "nope" } })).status, 404);
  const r = await call("/ai/avatar", { token: staff.token, method: "POST", body: { courseId: "c1", lessonId: "l1", presenterImageUrl: "https://example.com/a.jpg" } });
  assert.equal(r.status, 422);
  assert.match(r.data.error, /D_ID_API_KEY/);
  assert.equal((await db.doc("courses/c1/lessons/l1").get()).get("avatarStatus"), "FAILED");
});
console.log(`All ${passed} API checks passed.`);
