import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

export interface ChatMsg {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  text: string;
  read: boolean;
  createdAt: string;
  senderName?: string;
  senderAvatarColor?: string;
}

export interface Conversation {
  conversationId: string;
  otherId: string;
  otherName: string;
  otherRole: string;
  otherAvatarColor: string;
  lastMessage: string;
  lastMessageAt: string;
  unread: number;
}

type WsInbound =
  | { type: "chat"; message: ChatMsg }
  | { type: "pong" }
  | { type: "error"; message: string };

/** Get the JWT token from the cookie (same-origin) */
function getTokenFromCookie(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function useChat(currentUserId: string | undefined) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, ChatMsg[]>>({});
  const [unread, setUnread] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadConversations = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const data = await api<Conversation[]>("/api/chat/conversations");
      setConversations(data);
      setUnread(data.reduce((sum, c) => sum + c.unread, 0));
    } catch {
      // ignore
    }
  }, [currentUserId]);

  const loadMessages = useCallback(async (otherId: string) => {
    try {
      const data = await api<ChatMsg[]>(`/api/chat/${otherId}`);
      setMessages((prev) => ({ ...prev, [otherId]: data }));
      // Mark as read — refresh conversations to clear badge
      setConversations((prev) =>
        prev.map((c) => (c.otherId === otherId ? { ...c, unread: 0 } : c)),
      );
      setUnread((prev) => Math.max(0, prev - (conversations.find((c) => c.otherId === otherId)?.unread ?? 0)));
    } catch {
      // ignore
    }
  }, [conversations]);

  // WebSocket connection
  useEffect(() => {
    if (!currentUserId) return;

    function connect() {
      const token = getTokenFromCookie();
      if (!token) return;

      const proto = window.location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(`${proto}://${window.location.host}/ws?token=${encodeURIComponent(token)}`);
      wsRef.current = ws;

      ws.onmessage = (e) => {
        let msg: WsInbound;
        try { msg = JSON.parse(e.data as string) as WsInbound; } catch { return; }

        if (msg.type === "chat") {
          const m = msg.message;
          const otherId = m.senderId === currentUserId ? m.receiverId : m.senderId;

          // Append to open conversation if loaded
          setMessages((prev) => {
            const existing = prev[otherId] ?? [];
            if (existing.some((x) => x.id === m.id)) return prev;
            return { ...prev, [otherId]: [...existing, m] };
          });

          // Update conversation list
          setConversations((prev) => {
            const idx = prev.findIndex((c) => c.otherId === otherId);
            const isIncoming = m.senderId !== currentUserId;
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = {
                ...updated[idx],
                lastMessage: m.text,
                lastMessageAt: m.createdAt,
                unread: isIncoming ? updated[idx].unread + 1 : updated[idx].unread,
              };
              return updated.sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1));
            }
            // New conversation — reload
            void loadConversations();
            return prev;
          });

          if (m.senderId !== currentUserId) {
            setUnread((prev) => prev + 1);
          }
        }
      };

      ws.onclose = () => {
        reconnectTimer.current = setTimeout(connect, 3000);
      };

      ws.onerror = () => ws.close();
    }

    connect();
    void loadConversations();

    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [currentUserId, loadConversations]);

  const sendMessage = useCallback((to: string, text: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: "chat", to, text }));
  }, []);

  return { conversations, messages, unread, loadMessages, sendMessage, loadConversations };
}
