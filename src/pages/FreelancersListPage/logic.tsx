import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useQuery } from "@tanstack/react-query";

import { fetchFreelancers, type ApiFreelancer } from "../../api/freelancers";
import {
  selectAllFreelancerProfiles,
  upsertFreelancerProfile,
} from "../../database/sqlconstants";

export interface FreelancerProfileRow {
  id: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  skills_json: string | null;
  github_username: string | null;
  avatar_url: string | null;
  created_at: string;
}

export function useFreelancersListLogic() {
  const db = useSQLiteContext();
  const [localItems, setLocalItems] = React.useState<FreelancerProfileRow[]>([]);
  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["freelancers"],
    queryFn: fetchFreelancers,
  });

  const loadLocal = React.useCallback(async () => {
    const rows = await db.getAllAsync<FreelancerProfileRow>(selectAllFreelancerProfiles);
    setLocalItems(rows || []);
  }, [db]);

  React.useEffect(() => {
    void loadLocal();
  }, [loadLocal]);

  React.useEffect(() => {
    if (!data?.length) return;
    const sync = async (rows: ApiFreelancer[]) => {
      for (const item of rows) {
        await db.runAsync(upsertFreelancerProfile, [
          item.id,
          item.display_name,
          item.headline,
          item.bio,
          item.skills_json,
          item.github_username,
          item.avatar_url,
          item.created_at,
        ]);
      }
    };
    void sync(data).then(loadLocal);
  }, [data, db, loadLocal]);

  const mergedItems = React.useMemo(() => {
    const map = new Map<string, FreelancerProfileRow>();
    for (const item of data ?? []) {
      map.set(item.id, item as FreelancerProfileRow);
    }
    for (const item of localItems) {
      if (!map.has(item.id)) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.display_name.localeCompare(b.display_name)
    );
  }, [data, localItems]);

  return {
    items: mergedItems,
    isLoading,
    error: error instanceof Error ? error.message : error ? "Failed to load freelancers." : null,
    reload: async () => {
      await Promise.all([refetch(), loadLocal()]);
    },
  };
}


