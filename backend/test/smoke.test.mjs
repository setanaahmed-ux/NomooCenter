// End-to-end smoke test. Runs against the Firebase emulators (Auth,
// Firestore, Functions, Hosting) via `npm test` — no real project touched.
// Goes through Hosting (port 5000) so the /api/** rewrite is tested too.
import assert from "node:assert/strict";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const BASE = "http://127.0.0.1:5000/api";
const AUTH = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1";

initializeApp({ projectId: process.env.GCLOUD_PROJECT || "demo-nomoo" });
const db = getFirestore();

async function signUp(email, name) {
  const res = await fetch(`${AUTH}/accounts:signUp?key=fake-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "password123", displayName: name, returnSecureToken: true }),
  });
  const data = await res.json();
  assert.ok(data.idToken, `sign-up failed: ${JSON.stringify(data)}`);
  return { token: data.idToken, uid: data.localId };
}

async function call(path, { token, method = "GET", body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  return { status: res.status, data };
}

let passed = 0;
async function step(name, fn) {
  await fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log("NOMOO API smoke test");

await step("health check", async () => {
  const { status, data } = await call("/health");
  assert.equal(status, 200);
  assert.equal(data.ok, true);
});

const member = await signUp(`member${Date.now()}@test.dev`, "Mia Member");
const staff = await signUp(`staff${Date.now()}@test.dev`, "Ivan Instructor");

await step("rejects requests without sign-in", async () => {
  assert.equal((await call("/me")).status, 401);
  assert.equal((await call("/community/posts", { method: "POST", body: { body: "x" } })).status, 401);
});

await step("creates profile on first sign-in", async () => {
  const { status, data } = await call("/me", { token: member.token });
  assert.equal(status, 200);
  assert.equal(data.user.name, "Mia Member");
  assert.equal(data.user.role, "MEMBER");
});

await step("community: post, comment, list, permissions, delete", async () => {
  const post = await call("/community/posts", { token: member.token, method: "POST", body: { body: "Hello NOMOO" } });
  assert.equal(post.status, 201);
  const id = post.data.post.id;
  const comment = await call(`/community/posts/${id}/comments`, { token: member.token, method: "POST", body: { body: "First!" } });
  assert.equal(comment.status, 201);
  const feed = await call("/community/posts");
  const found = feed.data.posts.find((p) => p.id === id);
  assert.equal(found.comments.length, 1);
  assert.equal(found.commentCount, 1);
  assert.equal((await call(`/community/posts/${id}`, { token: staff.token, method: "DELETE" })).status, 403);
  assert.equal((await call(`/community/posts/${id}`, { token: member.token, method: "DELETE" })).status, 204);
  const members = await call("/community/members");
  assert.ok(members.data.members.length >= 2);
  assert.equal(members.data.members[0].email, undefined, "members list must not expose emails");
});

await step("members cannot create courses", async () => {
  assert.equal((await call("/courses", { token: member.token, method: "POST", body: { title: "X" } })).status, 403);
});

// Promote the second user (in production an ADMIN does this from the Manage page).
await call("/me", { token: staff.token });
await db.collection("users").doc(staff.uid).update({ role: "ADMIN" });

let courseId, lessonId, sessionId;
await step("admin: course + lesson", async () => {
  const c = await call("/courses", { token: staff.token, method: "POST", body: { title: "AI Foundations", description: "Intro" } });
  assert.equal(c.status, 201);
  courseId = c.data.course.id;
  const l = await call(`/courses/${courseId}/lessons`, {
    token: staff.token, method: "POST", body: { title: "Why AI", script: "Welcome!", order: 0 },
  });
  assert.equal(l.status, 201);
  lessonId = l.data.lesson.id;
  const list = await call("/courses");
  assert.equal(list.data.courses.find((x) => x.id === courseId).lessons[0].id, lessonId);
  const detail = await call(`/courses/${courseId}`);
  assert.equal(detail.data.course.lessons[0].avatarStatus, "NONE");
});

await step("AI features report clearly when keys are missing", async () => {
  const r = await call(`/courses/lessons/${lessonId}/script/generate`, { token: staff.token, method: "POST", body: { topic: "LLMs" } });
  assert.equal(r.status, 500);
  assert.match(r.data.error, /GEMINI_API_KEY/);
});

await step("live session: schedule, hidden link, register, mine", async () => {
  const start = new Date(Date.now() + 86400000).toISOString();
  const end = new Date(Date.now() + 90000000).toISOString();
  const noLink = await call("/live-sessions", { token: staff.token, method: "POST", body: { title: "Q&A", scheduledStart: start, scheduledEnd: end } });
  assert.equal(noLink.status, 422);
  const s = await call("/live-sessions", {
    token: staff.token, method: "POST",
    body: { title: "Q&A", courseId, scheduledStart: start, scheduledEnd: end, meetLink: "https://meet.google.com/abc-defg-hij" },
  });
  assert.equal(s.status, 201);
  sessionId = s.data.session.id;
  const list = await call("/live-sessions?upcoming=true");
  const listed = list.data.sessions.find((x) => x.id === sessionId);
  assert.ok(listed);
  assert.equal(listed.meetLink, undefined, "public list must hide the Meet link");
  const reg = await call(`/live-sessions/${sessionId}/register`, { token: member.token, method: "POST" });
  assert.equal(reg.data.meetLink, "https://meet.google.com/abc-defg-hij");
  await call(`/live-sessions/${sessionId}/register`, { token: member.token, method: "POST" }); // idempotent
  const again = await call("/live-sessions");
  assert.equal(again.data.sessions.find((x) => x.id === sessionId).registrationCount, 1);
  const mine = await call("/live-sessions/mine", { token: member.token });
  assert.equal(mine.data.sessions[0].id, sessionId);
});

await step("admin: list users and change roles", async () => {
  assert.equal((await call("/users", { token: member.token })).status, 403);
  const users = await call("/users", { token: staff.token });
  assert.ok(users.data.users.some((u) => u.id === member.uid));
  const r = await call(`/users/${member.uid}/role`, { token: staff.token, method: "PATCH", body: { role: "INSTRUCTOR" } });
  assert.equal(r.data.user.role, "INSTRUCTOR");
});

await step("validation errors are readable", async () => {
  const r = await call("/community/posts", { token: member.token, method: "POST", body: { body: "" } });
  assert.equal(r.status, 400);
  assert.equal(r.data.error, "Validation failed");
});

await step("site is served by Hosting", async () => {
  const res = await fetch("http://127.0.0.1:5000/");
  assert.equal(res.status, 200);
  assert.match(await res.text(), /NOMOO/);
});

console.log(`\nAll ${passed} checks passed.`);
