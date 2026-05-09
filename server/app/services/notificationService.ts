import { repositories } from "../models/index.ts";
import type { Notification } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { pushService } from "./pushService.ts";

export const notificationService = {
  async create(input: Omit<Notification, "id" | "createdAt" | "read">) {
    const notification = await repositories.notifications.create({
      ...input,
      id: createId("note"),
      createdAt: nowIso(),
      read: false,
    });

    // Fire push notification in parallel (best-effort)
    pushService.sendToUser(input.userId, {
      title: input.title,
      body: input.message,
      url: input.entityType === "mentorship" ? "/mentorships"
        : input.entityType === "event" ? "/events"
        : input.entityType === "opportunity" ? "/opportunities"
        : "/",
    }).catch(() => {}); // never throw

    return notification;
  },

  async listForUser(userId: string) {
    const list = await repositories.notifications.list();
    return list
      .filter((n) => n.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async markAsRead(userId: string, notificationId?: string) {
    const list = await repositories.notifications.list();
    const mine = list.filter((n) => n.userId === userId);
    await Promise.all(
      mine.map(async (n) => {
        if (!notificationId || n.id === notificationId) {
          await repositories.notifications.update({ ...n, read: true });
        }
      }),
    );
    return this.listForUser(userId);
  },

  async unreadCount(userId: string) {
    const list = await this.listForUser(userId);
    return list.filter((n) => !n.read).length;
  },
};
