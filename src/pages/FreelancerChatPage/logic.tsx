import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { insertMessageWithSender, selectMessagesByFreelancerIdDetailed } from "../../database/sqlconstants";
import { joinConversationRoom, leaveConversationRoom, persistIncomingChatMessage } from "../../services/chatRealtime";
import { makeChatRoomId, wsChat } from "../../services/wsChat";
import { createLocalNotification } from "../../notifications";
import { ensureConversationEntities } from "../../services/ensureEntities";

export interface FreelancerMessageRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  sender_role: "client" | "freelancer";
  subject: string;
  body: string;
  created_at: string;
  client_name: string;
  client_avatar_url: string | null;
}

interface UseFreelancerChatLogicResult {
  items: FreelancerMessageRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function upsertMessage(
  list: FreelancerMessageRow[],
  msg: FreelancerMessageRow
): FreelancerMessageRow[] {
  const idx = list.findIndex((m) => m.id === msg.id);
  if (idx >= 0) {
    const copy = list.slice();
    copy[idx] = msg;
    return copy;
  }
  return [...list, msg];
}

export function useFreelancerChatLogic(
  freelancerId: string,
  clientId: string
): UseFreelancerChatLogicResult {
  const db = useSQLiteContext();
  const [items, setItems] = React.useState<FreelancerMessageRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId || !clientId) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await db.getAllAsync<FreelancerMessageRow>(
        selectMessagesByFreelancerIdDetailed,
        [freelancerId]
      );
      setItems(rows.filter((row) => row.client_id === clientId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId, clientId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    if (!clientId || !freelancerId) return;
    const room = joinConversationRoom(clientId, freelancerId);
    const unsub = wsChat.onMessage(async (msg) => {
      if (msg.clientId !== clientId || msg.freelancerId !== freelancerId) return;
      await persistIncomingChatMessage(db, msg);
      if (msg.senderRole === "client") {
        await createLocalNotification(db, {
          userId: freelancerId,
          category: "messages",
          title: "New message",
          body: msg.body.slice(0, 80),
        });
      }
      // Smooth UX: append to state instead of reloading entire chat.
      setItems((prev) =>
        upsertMessage(prev, {
          id: msg.id,
          client_id: msg.clientId,
          freelancer_id: msg.freelancerId,
          sender_role: msg.senderRole,
          subject: msg.subject ?? "",
          body: msg.body,
          created_at: msg.createdAt,
          client_name: prev[0]?.client_name ?? "",
          client_avatar_url: prev[0]?.client_avatar_url ?? null,
        })
      );
    });
    return () => {
      unsub();
      leaveConversationRoom(room);
    };
  }, [clientId, freelancerId, db, load]);

  const sendMessage = React.useCallback(
    async (text: string) => {
      if (!clientId || !freelancerId) return;
      const trimmed = text.trim();
      if (!trimmed) return;

      const id = generateId();
      const createdAt = new Date().toISOString();

      await ensureConversationEntities(db, {
        client: { id: clientId, full_name: "Client" },
        freelancer: { id: freelancerId, display_name: "Freelancer" },
      });

      await db.runAsync(insertMessageWithSender, [
        id,
        clientId,
        freelancerId,
        "freelancer",
        "",
        trimmed,
        createdAt,
      ]);

      const room = makeChatRoomId(clientId, freelancerId);
      wsChat.join(room);
      wsChat.sendChat(room, {
        id,
        clientId,
        freelancerId,
        senderRole: "freelancer",
        subject: "",
        body: trimmed,
        createdAt,
      });

      await createLocalNotification(db, {
        userId: clientId,
        category: "messages",
        title: "New message",
        body: trimmed.slice(0, 80),
      });

      // Smooth UX: append to state instead of reloading entire chat.
      setItems((prev) =>
        upsertMessage(prev, {
          id,
          client_id: clientId,
          freelancer_id: freelancerId,
          sender_role: "freelancer",
          subject: "",
          body: trimmed,
          created_at: createdAt,
          client_name: prev[0]?.client_name ?? "",
          client_avatar_url: prev[0]?.client_avatar_url ?? null,
        })
      );
    },
    [clientId, freelancerId, db, load]
  );

  return {
    items,
    isLoading,
    error,
    reload: load,
    sendMessage,
  };
}
