import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { insertMessageWithSender, selectMessagesByClientIdDetailed } from "../../database/sqlconstants";
import { joinConversationRoom, leaveConversationRoom, persistIncomingChatMessage } from "../../services/chatRealtime";
import { makeChatRoomId, wsChat } from "../../services/wsChat";
import { createLocalNotification } from "../../notifications";
import { ensureConversationEntities } from "../../services/ensureEntities";

export interface ClientMessageRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  sender_role: "client" | "freelancer";
  subject: string;
  body: string;
  created_at: string;
  freelancer_name: string;
}

interface UseClientChatLogicResult {
  items: ClientMessageRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function upsertMessage(list: ClientMessageRow[], msg: ClientMessageRow): ClientMessageRow[] {
  const idx = list.findIndex((m) => m.id === msg.id);
  if (idx >= 0) {
    const copy = list.slice();
    copy[idx] = msg;
    return copy;
  }
  return [...list, msg];
}

export function useClientChatLogic(
  clientId: string,
  freelancerId: string
): UseClientChatLogicResult {
  const db = useSQLiteContext();
  const [items, setItems] = React.useState<ClientMessageRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!clientId || !freelancerId) return;
    setIsLoading(true);
    setError(null);
    try {
      const rows = await db.getAllAsync<ClientMessageRow>(
        selectMessagesByClientIdDetailed,
        [clientId]
      );
      setItems(rows.filter((row) => row.freelancer_id === freelancerId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [db, clientId, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  // Real-time updates via WS (stateless broadcast). Persist incoming messages to SQLite then reload.
  React.useEffect(() => {
    if (!clientId || !freelancerId) return;
    const room = joinConversationRoom(clientId, freelancerId);
    const unsub = wsChat.onMessage(async (msg) => {
      if (msg.clientId !== clientId || msg.freelancerId !== freelancerId) return;
      await persistIncomingChatMessage(db, msg);
      // Push/local notification + unread badge (recipient side)
      if (msg.senderRole === "freelancer") {
        await createLocalNotification(db, {
          userId: clientId,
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
          // Fallback: keep previous name if available; UI uses route name anyway.
          freelancer_name: prev[0]?.freelancer_name ?? "",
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

      // Persist locally first
      await db.runAsync(insertMessageWithSender, [
        id,
        clientId,
        freelancerId,
        "client",
        "", // subject is optional for chat UX (kept for backward compatibility)
        trimmed,
        createdAt,
      ]);

      // Broadcast
      const room = makeChatRoomId(clientId, freelancerId);
      wsChat.join(room);
      wsChat.sendChat(room, {
        id,
        clientId,
        freelancerId,
        senderRole: "client",
        subject: "",
        body: trimmed,
        createdAt,
      });

      // If you demo both roles on the same device, this creates the unread badge for the freelancer account too.
      await createLocalNotification(db, {
        userId: freelancerId,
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
          sender_role: "client",
          subject: "",
          body: trimmed,
          created_at: createdAt,
          freelancer_name: prev[0]?.freelancer_name ?? "",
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
