import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { selectMessagesByClientIdDetailed } from "../../database/sqlconstants";

export interface ClientMessageRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  subject: string;
  body: string;
  created_at: string;
  freelancer_name: string;
}

interface UseClientMessagesLogicResult {
  items: ClientMessageRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useClientMessagesLogic(clientId: string): UseClientMessagesLogicResult {
  const db = useSQLiteContext();
  const [items, setItems] = React.useState<ClientMessageRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await db.getAllAsync<ClientMessageRow>(
        selectMessagesByClientIdDetailed,
        [clientId]
      );
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [db, clientId]);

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
