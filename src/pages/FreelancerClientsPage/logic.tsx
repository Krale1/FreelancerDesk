import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { selectClientsByFreelancerId } from "../../database/sqlconstants";

export interface FreelancerClientRow {
  client_id: string;
  client_name: string;
  client_avatar_url: string | null;
  active_contracts: number;
  completed_contracts: number;
  last_activity: string | null;
}

interface UseFreelancerClientsLogicResult {
  clients: FreelancerClientRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useFreelancerClientsLogic(
  freelancerId: string
): UseFreelancerClientsLogicResult {
  const db = useSQLiteContext();
  const [clients, setClients] = React.useState<FreelancerClientRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) {
      setClients([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const rows = await db.getAllAsync<FreelancerClientRow>(
        selectClientsByFreelancerId,
        [freelancerId]
      );
      setClients(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load clients.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  return {
    clients,
    isLoading,
    error,
    reload: load,
  };
}
