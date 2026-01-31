import { WS_BASE_URL } from "../constants/ws";

export type SenderRole = "client" | "freelancer";

export interface WsChatMessage {
  id: string;
  clientId: string;
  freelancerId: string;
  senderRole: SenderRole;
  subject: string;
  body: string;
  createdAt: string;
}

type WsInbound =
  | { type: "joined"; room: string }
  | { type: "left"; room: string }
  | { type: "ack"; id?: string }
  | { type: "chat_message"; room: string; message: WsChatMessage };

type WsOutbound =
  | { type: "join"; room: string }
  | { type: "leave"; room: string }
  | { type: "chat_message"; room: string; message: WsChatMessage };

export function makeChatRoomId(clientId: string, freelancerId: string): string {
  return `chat:${clientId}:${freelancerId}`;
}

class WsChatClient {
  private ws: WebSocket | null = null;
  private isOpen = false;
  private listeners = new Set<(msg: WsChatMessage) => void>();
  private joinedRooms = new Set<string>();
  private outbox: WsOutbound[] = [];
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;

  connect() {
    if (this.ws) return;
    this.ws = new WebSocket(WS_BASE_URL);

    this.ws.onopen = () => {
      this.isOpen = true;
      this.reconnectAttempt = 0;
      // Re-join rooms
      for (const room of this.joinedRooms) {
        this.sendRaw({ type: "join", room });
      }
      // Flush outbox
      while (this.outbox.length > 0) {
        const msg = this.outbox.shift();
        if (msg) this.sendRaw(msg);
      }
    };

    this.ws.onmessage = (evt) => {
      const data = typeof evt.data === "string" ? evt.data : "";
      try {
        const msg = JSON.parse(data) as WsInbound;
        if (msg?.type === "chat_message" && msg.message) {
          for (const cb of this.listeners) cb(msg.message);
        }
      } catch {
        // ignore invalid payloads
      }
    };

    this.ws.onclose = () => {
      this.cleanupSocket();
      this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      // onclose will handle reconnection
    };
  }

  disconnect() {
    if (!this.ws) return;
    this.ws.close();
    this.cleanupSocket();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.reconnectAttempt = 0;
  }

  join(room: string) {
    this.joinedRooms.add(room);
    this.enqueue({ type: "join", room });
  }

  leave(room: string) {
    this.joinedRooms.delete(room);
    this.enqueue({ type: "leave", room });
  }

  sendChat(room: string, message: WsChatMessage) {
    this.enqueue({ type: "chat_message", room, message });
  }

  onMessage(cb: (msg: WsChatMessage) => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private enqueue(msg: WsOutbound) {
    // Ensure connection exists.
    this.connect();
    if (!this.isOpen) {
      this.outbox.push(msg);
      return;
    }
    this.sendRaw(msg);
  }

  private sendRaw(msg: WsOutbound) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.outbox.push(msg);
      return;
    }
    this.ws.send(JSON.stringify(msg));
  }

  private cleanupSocket() {
    this.isOpen = false;
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onclose = null;
      this.ws.onerror = null;
    }
    this.ws = null;
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    // Exponential backoff up to ~10s
    const delay = Math.min(10000, 500 * Math.pow(2, this.reconnectAttempt));
    this.reconnectAttempt += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }
}

export const wsChat = new WsChatClient();

