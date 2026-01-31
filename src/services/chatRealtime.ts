import type { SQLiteDatabase } from "expo-sqlite";

import { insertMessageWithSenderIgnore } from "../database/sqlconstants";
import { makeChatRoomId, wsChat, type WsChatMessage } from "./wsChat";
import { ensureConversationEntities } from "./ensureEntities";

export async function persistIncomingChatMessage(
  db: SQLiteDatabase,
  message: WsChatMessage
): Promise<void> {
  // Ensure FK-related rows exist before persisting.
  await ensureConversationEntities(db, {
    client: { id: message.clientId, full_name: "Client" },
    freelancer: { id: message.freelancerId, display_name: "Freelancer" },
  });
  await db.runAsync(insertMessageWithSenderIgnore, [
    message.id,
    message.clientId,
    message.freelancerId,
    message.senderRole,
    message.subject,
    message.body,
    message.createdAt,
  ]);
}

export function joinConversationRoom(clientId: string, freelancerId: string): string {
  const room = makeChatRoomId(clientId, freelancerId);
  wsChat.join(room);
  return room;
}

export function leaveConversationRoom(room: string) {
  wsChat.leave(room);
}

