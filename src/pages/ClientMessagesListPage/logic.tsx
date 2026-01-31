import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";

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

export interface ClientConversationRow {
  freelancer_id: string;
  freelancer_name: string;
  last_message: string;
  last_subject: string;
  last_created_at: string;
}

interface UseClientMessagesListLogicResult {
  conversations: ClientConversationRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

function toConversationRows(rows: ClientMessageRow[]): ClientConversationRow[] {
  const map = new Map<string, ClientConversationRow>();
  for (const row of rows) {
    const current = map.get(row.freelancer_id);
    if (!current || row.created_at > current.last_created_at) {
      map.set(row.freelancer_id, {
        freelancer_id: row.freelancer_id,
        freelancer_name: row.freelancer_name,
        last_message: row.body,
        last_subject: row.subject,
        last_created_at: row.created_at,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    b.last_created_at.localeCompare(a.last_created_at)
  );
}

export function useClientMessagesListLogic(
  clientId: string
): UseClientMessagesListLogicResult {
  const db = useSQLiteContext();
  const [conversations, setConversations] = React.useState<ClientConversationRow[]>([]);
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
      setConversations(toConversationRows(rows));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [db, clientId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  useFocusEffect(
    React.useCallback(() => {
      void load();
    }, [load])
  );

  return {
    conversations,
    isLoading,
    error,
    reload: load,
  };
}
