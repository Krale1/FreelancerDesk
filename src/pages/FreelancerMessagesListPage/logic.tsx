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
  client_avatar_url: string | null;
}

export interface FreelancerConversationRow {
  client_id: string;
  client_name: string;
  last_message: string;
  last_subject: string;
  last_created_at: string;
  client_avatar_url: string | null;
}

interface UseFreelancerMessagesListLogicResult {
  conversations: FreelancerConversationRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

function toConversationRows(rows: FreelancerMessageRow[]): FreelancerConversationRow[] {
  const map = new Map<string, FreelancerConversationRow>();
  for (const row of rows) {
    const current = map.get(row.client_id);
    if (!current || row.created_at > current.last_created_at) {
      map.set(row.client_id, {
        client_id: row.client_id,
        client_name: row.client_name,
        last_message: row.body,
        last_subject: row.subject,
        last_created_at: row.created_at,
        client_avatar_url: row.client_avatar_url ?? null,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    b.last_created_at.localeCompare(a.last_created_at)
  );
}

export function useFreelancerMessagesListLogic(
  freelancerId: string
): UseFreelancerMessagesListLogicResult {
  const db = useSQLiteContext();
  const [conversations, setConversations] = React.useState<FreelancerConversationRow[]>([]);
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
      setConversations(toConversationRows(rows));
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
    conversations,
    isLoading,
    error,
    reload: load,
  };
}
