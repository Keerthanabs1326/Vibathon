import { WebSocketServer, WebSocket } from "ws";
import type { IncomingMessage } from "http";
import type { Server } from "http";
import jwt from "jsonwebtoken";
import { repositories } from "../models/index.ts";
import { chatService } from "./chatService.ts";
import { pushService } from "./pushService.ts";

const JWT_SECRET = process.env.JWT_SECRET || "development-fallback-secret-key-123456";

interface AuthedSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
}

type WsMessage =
  | { type: "chat"; to: string; text: string }
  | { type: "ping" };

type WsOutbound =
  | { type: "chat"; message: import("../types/domain.ts").ChatMessage & { senderName: string; senderAvatarColor: string } }
  | { type: "pong" }
  | { type: "error"; message: string };

// Map userId → set of open sockets (user may have multiple tabs)
const connections = new Map<string, Set<AuthedSocket>>();

function send(socket: AuthedSocket, data: WsOutbound) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(data));
  }
}

function broadcast(userId: string, data: WsOutbound) {
  const sockets = connections.get(userId);
  if (!sockets) return;
  for (const s of sockets) send(s, data);
}

export function createWsServer(httpServer: Server) {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  // Heartbeat — drop dead connections every 30s
  const heartbeat = setInterval(() => {
    wss.clients.forEach((raw) => {
      const ws = raw as AuthedSocket;
      if (!ws.isAlive) { ws.terminate(); return; }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30_000);

  wss.on("close", () => clearInterval(heartbeat));

  wss.on("connection", async (raw: AuthedSocket, req: IncomingMessage) => {
    raw.isAlive = true;
    raw.on("pong", () => { raw.isAlive = true; });

    // Authenticate via ?token= query param (cookie not available in WS upgrade)
    const url = new URL(req.url || "/", "http://localhost");
    const token = url.searchParams.get("token");

    if (!token) {
      raw.close(4001, "Unauthorized");
      return;
    }

    try {
      const payload = jwt.verify(token, JWT_SECRET) as { userId?: string };
      if (!payload.userId) throw new Error("No userId");
      raw.userId = payload.userId;
    } catch {
      raw.close(4001, "Invalid token");
      return;
    }

    // Register connection
    if (!connections.has(raw.userId!)) connections.set(raw.userId!, new Set());
    connections.get(raw.userId!)!.add(raw);

    raw.on("close", () => {
      const set = connections.get(raw.userId!);
      if (set) {
        set.delete(raw);
        if (set.size === 0) connections.delete(raw.userId!);
      }
    });

    raw.on("message", async (data) => {
      let msg: WsMessage;
      try {
        msg = JSON.parse(data.toString()) as WsMessage;
      } catch {
        send(raw, { type: "error", message: "Invalid JSON" });
        return;
      }

      if (msg.type === "ping") {
        send(raw, { type: "pong" });
        return;
      }

      if (msg.type === "chat") {
        try {
          const saved = await chatService.sendMessage(raw.userId!, msg.to, msg.text);
          const sender = await repositories.users.findById(raw.userId!);
          const enriched = {
            ...saved,
            senderName: sender?.name || "Unknown",
            senderAvatarColor: sender?.avatarColor || "bg-slate-500",
          };

          // Deliver to sender (all their tabs) and receiver
          broadcast(raw.userId!, { type: "chat", message: enriched });
          broadcast(msg.to, { type: "chat", message: enriched });

          // Push notification if receiver is offline
          if (!connections.has(msg.to)) {
            await pushService.sendToUser(msg.to, {
              title: `New message from ${sender?.name || "Someone"}`,
              body: msg.text.length > 80 ? msg.text.slice(0, 80) + "…" : msg.text,
              url: "/messages",
            });
          }
        } catch (err) {
          send(raw, { type: "error", message: err instanceof Error ? err.message : "Send failed" });
        }
      }
    });
  });

  return wss;
}

/** Check if a user is currently connected via WebSocket */
export function isOnline(userId: string): boolean {
  return connections.has(userId) && (connections.get(userId)?.size ?? 0) > 0;
}
