import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import {
  selectJobRequestsByFreelancerIdDetailed,
  updateJobRequestStatus,
} from "../../database/sqlconstants";

export type JobRequestStatus = "pending" | "accepted" | "rejected";

export interface FreelancerIncomingRequestRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  title: string;
  description: string;
  amount: number;
  deadline: string | null;
  status: JobRequestStatus;
  created_at: string;
  client_name: string;
}

interface UseFreelancerIncomingRequestsLogicResult {
  items: FreelancerIncomingRequestRow[];
  isLoading: boolean;
  error: string | null;
  updateStatus: (id: string, status: JobRequestStatus) => Promise<void>;
  reload: () => Promise<void>;
}

export function useFreelancerIncomingRequestsLogic(
  freelancerId: string
): UseFreelancerIncomingRequestsLogicResult {
  const db = useSQLiteContext();
  const [items, setItems] = React.useState<FreelancerIncomingRequestRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await db.getAllAsync<FreelancerIncomingRequestRow>(
        selectJobRequestsByFreelancerIdDetailed,
        [freelancerId]
      );
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = React.useCallback(
    async (id: string, status: JobRequestStatus) => {
      await db.runAsync(updateJobRequestStatus, [status, id]);
      await load();
    },
    [db, load]
  );

  return {
    items,
    isLoading,
    error,
    updateStatus,
    reload: load,
  };
}
