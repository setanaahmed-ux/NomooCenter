import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { DocumentSnapshot, FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";

// Inside Cloud Functions (and the emulator) the Admin SDK picks up the project
// and credentials automatically — no service-account key file needed.
if (!getApps().length) initializeApp();

export const db = getFirestore();
export const adminAuth = getAuth();
export { FieldValue, Timestamp };

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Converts Firestore Timestamps to ISO strings (recursively) so API responses
// are plain JSON the frontend can use directly.
export function serialize(value: unknown): any {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, serialize(v)]));
  }
  return value;
}

export function fromSnap(snap: DocumentSnapshot): any {
  return serialize({ id: snap.id, ...snap.data() });
}

export async function getOr404(collection: string, id: string, label: string) {
  const snap = await db.collection(collection).doc(id).get();
  if (!snap.exists) throw new HttpError(404, `${label} not found`);
  return snap;
}
