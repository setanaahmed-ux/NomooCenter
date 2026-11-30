import { DecodedIdToken } from "firebase-admin/auth";
import { db, Timestamp } from "../../utils/firebase";
import { env } from "../../config/env";

export const ROLES = ["MEMBER", "INSTRUCTOR", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export interface Profile {
  name: string;
  email: string | null;
  avatarUrl: string | null;
  role: Role;
  createdAt: Timestamp;
}

export const usersCol = () => db.collection("users");

// Loads users/{uid}, creating it on first sign-in. Verified emails listed in
// ADMIN_EMAILS are promoted to ADMIN automatically (bootstraps the first admin).
export async function ensureProfile(token: DecodedIdToken): Promise<Profile> {
  const ref = usersCol().doc(token.uid);
  const snap = await ref.get();
  const email = token.email?.toLowerCase() ?? null;
  const isBootstrapAdmin = Boolean(email && token.email_verified && env.adminEmails.includes(email));

  if (!snap.exists) {
    const profile: Profile = {
      name: (token.name as string | undefined) || email?.split("@")[0] || "Member",
      email,
      avatarUrl: (token.picture as string | undefined) ?? null,
      role: isBootstrapAdmin ? "ADMIN" : "MEMBER",
      createdAt: Timestamp.now(),
    };
    // create() fails if a parallel request already made it — then just read it.
    await ref.create(profile).catch(() => undefined);
    return ((await ref.get()).data() as Profile) ?? profile;
  }

  const profile = snap.data() as Profile;
  if (isBootstrapAdmin && profile.role !== "ADMIN") {
    await ref.update({ role: "ADMIN" });
    profile.role = "ADMIN";
  }
  return profile;
}
