import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import {
  insertFreelancerProfile,
  selectFreelancerProfileById,
  selectUserById,
  updateFreelancerProfile,
} from "../../database/sqlconstants";
import type { FreelancerProfileRow } from "../FreelancerProfilePage/logic";

export interface ProfileFormData {
  display_name: string;
  headline: string | null;
  bio: string | null;
  skills: string[];
  github_username: string | null;
  avatar_url: string | null;
}

interface UseFreelancerProfileSettingsLogicResult {
  profile: FreelancerProfileRow | null;
  isLoading: boolean;
  error: string | null;
  saveProfile: (data: ProfileFormData) => Promise<void>;
  reload: () => Promise<void>;
}

export function useFreelancerProfileSettingsLogic(
  freelancerId: string
): UseFreelancerProfileSettingsLogicResult {
  const db = useSQLiteContext();
  const [profile, setProfile] = React.useState<FreelancerProfileRow | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let row = await db.getFirstAsync<FreelancerProfileRow>(
        selectFreelancerProfileById,
        [freelancerId]
      );

      if (!row) {
        const userRow = await db.getFirstAsync<{ full_name: string }>(selectUserById, [
          freelancerId,
        ]);
        const displayName = userRow?.full_name?.trim() || "Freelancer";
        const createdAt = new Date().toISOString();
        await db.runAsync(insertFreelancerProfile, [
          freelancerId,
          displayName,
          null,
          null,
          JSON.stringify([]),
          null,
          null,
          createdAt,
        ]);
        row = await db.getFirstAsync<FreelancerProfileRow>(
          selectFreelancerProfileById,
          [freelancerId]
        );
      }

      setProfile(row ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const saveProfile = React.useCallback(
    async (data: ProfileFormData) => {
      if (!freelancerId) {
        throw new Error("Please log in to update your profile.");
      }
      const skillsJson = JSON.stringify(data.skills);
      await db.runAsync(updateFreelancerProfile, [
        data.display_name.trim(),
        data.headline?.trim() || null,
        data.bio?.trim() || null,
        skillsJson,
        data.github_username?.trim() || null,
        data.avatar_url || null,
        freelancerId,
      ]);
      await load();
    },
    [db, freelancerId, load]
  );

  return {
    profile,
    isLoading,
    error,
    saveProfile,
    reload: load,
  };
}
