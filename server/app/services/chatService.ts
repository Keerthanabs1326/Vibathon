import { repositories } from "../models/index.ts";
import type { ChatMessage } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { AppError } from "../errors/AppError.ts";

/** Canonical conversation ID — always sorted so A↔B and B↔A are the same */
export function conversationId(userA: string, userB: string): string {
  return [userA, userB].sort().join("_");
}

export const chatService = {
  /** List all conversations for a user with the last message and unread count */
  async listConversations(userId: string) {
    const convIds = await repositories.chatMessages.listConversationsForUser(userId);
    const users = await repositories.users.list();
    const userMap = new Map(users.map((u) => [u.id, u]));

    const conversations = await Promise.all(
      convIds.map(async (cid) => {
        const messages = await repositories.chatMessages.listByConversation(cid);
        const last = messages[messages.length - 1];
        const otherId = last.senderId === userId ? last.receiverId : last.senderId;
        const other = userMap.get(otherId);
        const unread = messages.filter((m) => m.receiverId === userId && !m.read).length;
        return {
          conversationId: cid,
          otherId,
          otherName: other?.name || "Unknown",
          otherRole: other?.role || "student",
          otherAvatarColor: other?.avatarColor || "bg-slate-500",
          lastMessage: last.text,
          lastMessageAt: last.createdAt,
          unread,
        };
      }),
    );

    return conversations.sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1));
  },

  /** Get messages in a conversation, mark them as read */
  async getMessages(userId: string, otherId: string) {
    const cid = conversationId(userId, otherId);
    const messages = await repositories.chatMessages.listByConversation(cid);
    await repositories.chatMessages.markRead(cid, userId);
    return messages;
  },

  /** Send a message */
  async sendMessage(senderId: string, receiverId: string, text: string): Promise<ChatMessage> {
    if (!text.trim()) throw new AppError("Message cannot be empty", 400);

    const receiver = await repositories.users.findById(receiverId);
    if (!receiver) throw new AppError("Recipient not found", 404);

    const cid = conversationId(senderId, receiverId);
    const msg: ChatMessage = {
      id: createId("msg"),
      conversationId: cid,
      senderId,
      receiverId,
      text: text.trim(),
      read: false,
      createdAt: nowIso(),
    };

    return repositories.chatMessages.create(msg);
  },

  async unreadCount(userId: string) {
    return repositories.chatMessages.unreadCount(userId);
  },
};
