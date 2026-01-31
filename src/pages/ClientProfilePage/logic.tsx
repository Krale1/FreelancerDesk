import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { selectUserById, updateUserProfile } from "../../database/sqlconstants";

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: string;
  created_at: string;
}

interface UseClientProfileLogicResult {
  userRow: UserRow | null;
  isLoading: boolean;
  error: string | null;
  saveProfile: (data: { full_name: string; email: string; avatar_url: string | null }) => Promise<void>;
  reload: () => Promise<void>;
}

export function useClientProfileLogic(userId: string): UseClientProfileLogicResult {
  const db = useSQLiteContext();
  const [userRow, setUserRow] = React.useState<UserRow | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!userId) {
      setUserRow(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const row = await db.getFirstAsync<UserRow>(selectUserById, [userId]);
      setUserRow(row ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile.");
    } finally {
      setIsLoading(false);
    }
  }, [db, userId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const saveProfile = React.useCallback(
    async (data: { full_name: string; email: string; avatar_url: string | null }) => {
      if (!userId) throw new Error("Missing user id.");
      await db.runAsync(updateUserProfile, [
        data.full_name.trim(),
        data.email.trim().toLowerCase(),
        data.avatar_url,
        userId,
      ]);
      await load();
    },
    [db, userId, load]
  );

  return {
    userRow,
    isLoading,
    error,
    saveProfile,
    reload: load,
  };
}
