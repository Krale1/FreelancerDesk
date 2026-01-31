import * as SQLite from "expo-sqlite";
import type { SQLiteDatabase } from "expo-sqlite";

import {
  createProjectsIndexes,
  createProjectsTable,
  createSchemaMetaTable,
  createServicesIndexes,
  createServicesTable,
  createFreelancerProfilesIndexes,
  createFreelancerProfilesTable,
  createContractsIndexes,
  createContractsTable,
  createInvoicesIndexes,
  createInvoicesTable,
  createJobRequestsIndexes,
  createJobRequestsTable,
  createMessagesIndexes,
  createMessagesTable,
  createNotificationsIndexes,
  createNotificationsTable,
  createTestimonialsIndexes,
  createTestimonialsTable,
  createUsersIndexes,
  createUsersTable,
  getSchemaVersion,
  setSchemaVersion,
} from "./sqlconstants";

export const dbName = "freelancer_portfolio.db";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function resetDatabase(): Promise<void> {
  const maxAttempts = 3;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await SQLite.deleteDatabaseAsync(dbName);
      return;
    } catch (error) {
      lastError = error;
      try {
        const db = await SQLite.openDatabaseAsync(dbName, { useNewConnection: true });
        await db.closeAsync();
      } catch {
        // ignore close errors and retry delete
      }
      await wait(200 * attempt);
    }
  }

  throw lastError;
}

const SCHEMA_VERSION = 10;

async function ensureUsersSchema(db: SQLiteDatabase) {
  await db.execAsync(createUsersTable);
  for (const idx of createUsersIndexes) {
    await db.execAsync(idx);
  }

  const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(users);`);
  const names = new Set(cols.map((c) => c.name));

  const addCol = async (name: string, type: string) => {
    if (names.has(name)) return;
    await db.execAsync(`ALTER TABLE users ADD COLUMN ${name} ${type};`);
  };

  await addCol("avatar_url", "TEXT");
}

async function ensurePragmas(db: SQLiteDatabase) {
  await db.execAsync(`PRAGMA foreign_keys = ON;`);
  await db.execAsync(`PRAGMA journal_mode = WAL;`);
}

async function ensureFreelancerProfilesSchema(db: SQLiteDatabase) {
  // Ensure table exists (idempotent)
  await db.execAsync(createFreelancerProfilesTable);

  // Ensure columns exist (handles older DBs created with an earlier schema)
  let cols = await db.getAllAsync<{ name: string; notnull: number }>(
    `PRAGMA table_info(freelancer_profiles);`
  );
  const bioCol = cols.find((c) => c.name === "bio");
  if (bioCol && bioCol.notnull === 1) {
    await db.execAsync(`PRAGMA foreign_keys = OFF;`);
    await db.execAsync(`
CREATE TABLE freelancer_profiles_new (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  headline TEXT,
  bio TEXT,
  skills_json TEXT,
  github_username TEXT,
  avatar_url TEXT,
  created_at TEXT NOT NULL
);`);
    await db.execAsync(`
INSERT INTO freelancer_profiles_new (
  id,
  display_name,
  headline,
  bio,
  skills_json,
  github_username,
  avatar_url,
  created_at
)
SELECT
  id,
  display_name,
  headline,
  bio,
  skills_json,
  github_username,
  avatar_url,
  created_at
FROM freelancer_profiles;`);
    await db.execAsync(`DROP TABLE freelancer_profiles;`);
    await db.execAsync(`ALTER TABLE freelancer_profiles_new RENAME TO freelancer_profiles;`);
    await db.execAsync(`PRAGMA foreign_keys = ON;`);
    cols = await db.getAllAsync<{ name: string; notnull: number }>(
      `PRAGMA table_info(freelancer_profiles);`
    );
  }

  for (const idx of createFreelancerProfilesIndexes) {
    await db.execAsync(idx);
  }

  const names = new Set(cols.map((c) => c.name));

  const addCol = async (name: string, type: string) => {
    if (names.has(name)) return;
    await db.execAsync(`ALTER TABLE freelancer_profiles ADD COLUMN ${name} ${type};`);
  };

  await addCol("headline", "TEXT");
  await addCol("bio", "TEXT");
  await addCol("skills_json", "TEXT");
  await addCol("github_username", "TEXT");
  await addCol("avatar_url", "TEXT");
}

async function getVersion(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ value: string }>(getSchemaVersion);
  if (!row?.value) return 0;
  const n = Number(row.value);
  return Number.isFinite(n) ? n : 0;
}

async function setVersion(db: SQLiteDatabase, version: number): Promise<void> {
  await db.runAsync(setSchemaVersion, [String(version)]);
}

export async function onInitDb(db: SQLiteDatabase) {
  await ensurePragmas(db);
  await db.execAsync(createSchemaMetaTable);

  const version = await getVersion(db);

  if (version < 1) {
    await ensureUsersSchema(db);
    await setVersion(db, 1);
  }
  if (version >= 1) {
    await ensureUsersSchema(db);
  }

  if (version < 2) {
    await ensureFreelancerProfilesSchema(db);
    await setVersion(db, 2);
  } else {
    // Even when schema_version is already 2, make sure the table matches expected columns.
    await ensureFreelancerProfilesSchema(db);
  }

  // Ensure projects, services, testimonials tables exist with all columns
  async function ensureProjectsSchema(db: SQLiteDatabase) {
    // Check if table exists and has wrong schema (old column names)
    try {
      const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(projects);`);
      if (cols.length > 0) {
        const names = new Set(cols.map((c) => c.name));
        // If old column exists or new column doesn't exist, drop and recreate
        if (names.has("tech_stack_json") || !names.has("technologies_json")) {
          // Drop old table and recreate with correct schema
          await db.execAsync(`DROP TABLE IF EXISTS projects;`);
        }
      }
    } catch {
      // Table doesn't exist, that's fine
    }

    await db.execAsync(createProjectsTable);
    for (const idx of createProjectsIndexes) {
      await db.execAsync(idx);
    }

    // Ensure all columns exist (safety check)
    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(projects);`);
    const names = new Set(cols.map((c) => c.name));

    const addCol = async (name: string, type: string) => {
      if (names.has(name)) return;
      await db.execAsync(`ALTER TABLE projects ADD COLUMN ${name} ${type};`);
    };

    await addCol("image_url", "TEXT");
    await addCol("image_urls_json", "TEXT");
    await addCol("technologies_json", "TEXT");
    await addCol("project_url", "TEXT");
  }

  async function ensureServicesSchema(db: SQLiteDatabase) {
    await db.execAsync(createServicesTable);
    for (const idx of createServicesIndexes) {
      await db.execAsync(idx);
    }

    // Ensure all columns exist
    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(services);`);
    const names = new Set(cols.map((c) => c.name));

    const addCol = async (name: string, type: string) => {
      if (names.has(name)) return;
      await db.execAsync(`ALTER TABLE services ADD COLUMN ${name} ${type};`);
    };

    await addCol("price_range", "TEXT");
  }

  async function ensureTestimonialsSchema(db: SQLiteDatabase) {
    await db.execAsync(createTestimonialsTable);

    // Ensure all columns exist
    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(testimonials);`);
    const names = new Set(cols.map((c) => c.name));

    const addCol = async (name: string, type: string) => {
      if (names.has(name)) return;
      await db.execAsync(`ALTER TABLE testimonials ADD COLUMN ${name} ${type};`);
    };

    await addCol("client_id", "TEXT");
    await addCol("contract_id", "TEXT");
    await addCol("client_title", "TEXT");
    await addCol("rating", "INTEGER");

    for (const idx of createTestimonialsIndexes) {
      await db.execAsync(idx);
    }
  }

  async function ensureNotificationsSchema(db: SQLiteDatabase) {
    await db.execAsync(createNotificationsTable);
    for (const idx of createNotificationsIndexes) {
      await db.execAsync(idx);
    }

    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(notifications);`);
    const names = new Set(cols.map((c) => c.name));

    const addCol = async (name: string, type: string) => {
      if (names.has(name)) return;
      await db.execAsync(`ALTER TABLE notifications ADD COLUMN ${name} ${type};`);
    };

    await addCol("category", "TEXT");
    await addCol("title", "TEXT");
    await addCol("body", "TEXT");
    await addCol("is_read", "INTEGER DEFAULT 0");
    await addCol("created_at", "TEXT");
  }

  async function ensureJobRequestsSchema(db: SQLiteDatabase) {
    await db.execAsync(createJobRequestsTable);
    for (const idx of createJobRequestsIndexes) {
      await db.execAsync(idx);
    }

    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(job_requests);`);
    const names = new Set(cols.map((c) => c.name));

    const addCol = async (name: string, type: string) => {
      if (names.has(name)) return;
      await db.execAsync(`ALTER TABLE job_requests ADD COLUMN ${name} ${type};`);
    };

    await addCol("amount", "REAL DEFAULT 0");
  }

  async function ensureMessagesSchema(db: SQLiteDatabase) {
    await db.execAsync(createMessagesTable);
    for (const idx of createMessagesIndexes) {
      await db.execAsync(idx);
    }

    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(messages);`);
    const names = new Set(cols.map((c) => c.name));
    if (!names.has("sender_role")) {
      await db.execAsync(
        "ALTER TABLE messages ADD COLUMN sender_role TEXT NOT NULL DEFAULT 'client' CHECK(sender_role IN ('client','freelancer'));"
      );
    }
  }

  async function ensureContractsSchema(db: SQLiteDatabase) {
    let needsRecreate = false;
    try {
      const row = await db.getFirstAsync<{ sql: string | null }>(
        `SELECT sql FROM sqlite_master WHERE type='table' AND name='contracts';`
      );
      if (row?.sql && !row.sql.includes("'submitted'")) {
        needsRecreate = true;
      }
    } catch {
      // ignore
    }

    if (needsRecreate) {
      await db.execAsync(`DROP TABLE IF EXISTS invoices;`);
      await db.execAsync(`DROP TABLE IF EXISTS contracts;`);
    }

    await db.execAsync(createContractsTable);
    for (const idx of createContractsIndexes) {
      await db.execAsync(idx);
    }

    const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(contracts);`);
    const names = new Set(cols.map((c) => c.name));
    const addCol = async (name: string, type: string) => {
      if (names.has(name)) return;
      await db.execAsync(`ALTER TABLE contracts ADD COLUMN ${name} ${type};`);
    };

    await addCol("summary", "TEXT");
    await addCol("budget_range", "TEXT");
    await addCol("deadline", "TEXT");
    await addCol("start_date", "TEXT");
    await addCol("end_date", "TEXT");
  }

  async function ensureInvoicesSchema(db: SQLiteDatabase) {
    await db.execAsync(createInvoicesTable);
    for (const idx of createInvoicesIndexes) {
      await db.execAsync(idx);
    }
  }

  if (version < 3) {
    // Create projects, services, testimonials tables
    // Note: These functions will drop and recreate tables if they have wrong schema
    await ensureProjectsSchema(db);
    await ensureServicesSchema(db);
    await ensureTestimonialsSchema(db);

    await setVersion(db, 3);
  } else {
    // Even when schema_version is already 3, make sure tables have correct schema
    // This handles cases where tables were created with wrong schema (e.g., tech_stack_json instead of technologies_json)
    try {
      // These functions will check for wrong schema and recreate if needed
      await ensureProjectsSchema(db);
      await ensureServicesSchema(db);
      await ensureTestimonialsSchema(db);
    } catch (e) {
      // Tables might not exist yet, that's ok - they'll be created on next migration
      console.warn("Schema validation warning:", e);
    }
  }

  if (version < 4) {
    await ensureJobRequestsSchema(db);
    await setVersion(db, 4);
  } else {
    try {
      await ensureJobRequestsSchema(db);
    } catch (e) {
      console.warn("Schema validation warning:", e);
    }
  }

  if (version < 5) {
    await ensureMessagesSchema(db);
    await setVersion(db, 5);
  } else {
    try {
      await ensureMessagesSchema(db);
    } catch (e) {
      console.warn("Schema validation warning:", e);
    }
  }

  if (version < 6) {
    await ensureUsersSchema(db);
    await setVersion(db, 6);
  } else {
    try {
      await ensureUsersSchema(db);
    } catch (e) {
      console.warn("Schema validation warning:", e);
    }
  }

  if (version < 7) {
    await ensureContractsSchema(db);
    await ensureInvoicesSchema(db);
    await setVersion(db, 7);
  } else {
    try {
      await ensureContractsSchema(db);
      await ensureInvoicesSchema(db);
    } catch (e) {
      console.warn("Schema validation warning:", e);
    }
  }

  if (version < 8) {
    await ensureProjectsSchema(db);
    await setVersion(db, 8);
  }

  if (version < 9) {
    await ensureTestimonialsSchema(db);
    await setVersion(db, 9);
  }

  if (version < 10) {
    await ensureNotificationsSchema(db);
    await setVersion(db, 10);
  }
}

export function onDbError(error: unknown) {
  console.error("SQLite init error:", error);
}




