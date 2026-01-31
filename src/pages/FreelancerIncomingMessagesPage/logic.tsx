import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { selectMessagesByFreelancerIdDetailed } from "../../database/sqlconstants";

export interface FreelancerMessageRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  subject: string;
  body: string;
  created_at: string;
  client_name: string;
}

interface UseFreelancerIncomingMessagesLogicResult {
  items: FreelancerMessageRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useFreelancerIncomingMessagesLogic(
  freelancerId: string
): UseFreelancerIncomingMessagesLogicResult {
  const db = useSQLiteContext();
  const [items, setItems] = React.useState<FreelancerMessageRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await db.getAllAsync<FreelancerMessageRow>(
        selectMessagesByFreelancerIdDetailed,
        [freelancerId]
      );
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  return {
    items,
    isLoading,
    error,
    reload: load,
  };
}
