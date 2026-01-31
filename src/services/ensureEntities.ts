import type { SQLiteDatabase } from "expo-sqlite";

import {
  insertUser,
  selectFreelancerProfileById,
  selectUserById,
  upsertFreelancerProfile,
} from "../database/sqlconstants";

type UserRole = "client" | "freelancer";

function shadowEmailForId(id: string, role: UserRole): string {
  const safe = id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64) || "unknown";
  return `shadow-${role}-${safe}@freelancedesk.local`;
}

async function ensureUserExists(
  db: SQLiteDatabase,
  user: { id: string; role: UserRole; full_name: string; email?: string; created_at?: string }
): Promise<void> {
  const existing = await db.getFirstAsync<{ id: string }>(selectUserById, [user.id]);
  if (existing?.id) return;

  const createdAt = user.created_at ?? new Date().toISOString();
  const email = user.email ?? shadowEmailForId(user.id, user.role);

  // These are only needed to satisfy NOT NULL constraints. "Shadow" users are not meant to log in.
  const passwordSalt = "shadow";
  const passwordHash = "shadow";

  await db.runAsync(insertUser, [
    user.id,
    user.role,
    user.full_name || (user.role === "freelancer" ? "Freelancer" : "Client"),
    email,
    passwordSalt,
    passwordHash,
    createdAt,
  ]);
}

async function ensureFreelancerProfileExists(
  db: SQLiteDatabase,
  profile: {
    id: string;
    display_name?: string | null;
    headline?: string | null;
    bio?: string | null;
    skills_json?: string | null;
    github_username?: string | null;
    avatar_url?: string | null;
    created_at?: string;
  }
): Promise<void> {
  const existing = await db.getFirstAsync<{ id: string }>(selectFreelancerProfileById, [profile.id]);
  if (existing?.id) return;

  const createdAt = profile.created_at ?? new Date().toISOString();
  await db.runAsync(upsertFreelancerProfile, [
    profile.id,
    profile.display_name?.trim() || "Freelancer",
    profile.headline ?? null,
    profile.bio ?? null,
    profile.skills_json ?? null,
    profile.github_username ?? null,
    profile.avatar_url ?? null,
    createdAt,
  ]);
}

/**
 * Ensures all local rows needed to satisfy FK constraints exist before inserting:
 * - messages(client_id -> users.id, freelancer_id -> freelancer_profiles.id)
 * - job_requests(client_id -> users.id, freelancer_id -> freelancer_profiles.id)
 * - notifications(user_id -> users.id)
 *
 * This is important when a freelancer comes from the API and hasn't been created locally via register.
 */
export async function ensureConversationEntities(
  db: SQLiteDatabase,
  input: {
    client: { id: string; full_name?: string; created_at?: string };
    freelancer: {
      id: string;
      display_name?: string | null;
      headline?: string | null;
      bio?: string | null;
      skills_json?: string | null;
      github_username?: string | null;
      avatar_url?: string | null;
      created_at?: string;
    };
  }
): Promise<void> {
  const clientName = input.client.full_name?.trim() || "Client";
  const freelancerName = input.freelancer.display_name?.trim() || "Freelancer";

  // FK: job_requests.client_id/messages.client_id/notifications.user_id (for client notifications)
  await ensureUserExists(db, {
    id: input.client.id,
    role: "client",
    full_name: clientName,
    created_at: input.client.created_at,
  });

  // FK: messages.freelancer_id/job_requests.freelancer_id + JOINs for message lists
  await ensureFreelancerProfileExists(db, {
    ...input.freelancer,
    id: input.freelancer.id,
    display_name: freelancerName,
  });

  // FK: notifications.user_id when notifying a freelancer
  await ensureUserExists(db, {
    id: input.freelancer.id,
    role: "freelancer",
    full_name: freelancerName,
    created_at: input.freelancer.created_at,
  });
}

