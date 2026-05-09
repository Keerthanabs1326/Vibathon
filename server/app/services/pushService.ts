import webpush from "web-push";
import { repositories } from "../models/index.ts";
import type { PushSubscription } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";

// VAPID keys — generate once and store in env vars.
// If not set, generate ephemeral keys (dev only — push won't persist across restarts).
function getVapidKeys() {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (pub && priv) return { publicKey: pub, privateKey: priv };
  // Generate ephemeral keys for development
  const keys = webpush.generateVAPIDKeys();
  console.log("⚠️  VAPID keys not set. Generated ephemeral keys (dev only).");
  console.log("   VAPID_PUBLIC_KEY=", keys.publicKey);
  console.log("   VAPID_PRIVATE_KEY=", keys.privateKey);
  return keys;
}

const vapidKeys = getVapidKeys();

webpush.setVapidDetails(
  `mailto:${process.env.SMTP_USER || "admin@alumni.edu"}`,
  vapidKeys.publicKey,
  vapidKeys.privateKey,
);

export const pushService = {
  getPublicKey() {
    return vapidKeys.publicKey;
  },

  async subscribe(userId: string, sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
    const record: PushSubscription = {
      id: createId("push"),
      userId,
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
      createdAt: nowIso(),
    };
    return repositories.pushSubscriptions.upsert(record);
  },

  async unsubscribe(endpoint: string) {
    await repositories.pushSubscriptions.delete(endpoint);
  },

  /** Send a push notification to all subscriptions for a user */
  async sendToUser(userId: string, payload: { title: string; body: string; url?: string }) {
    const subs = await repositories.pushSubscriptions.findByUser(userId);
    const results = await Promise.allSettled(
      subs.map((s) =>
        webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
        ),
      ),
    );

    // Clean up expired/invalid subscriptions
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      if (result.status === "rejected") {
        const err = result.reason as { statusCode?: number };
        if (err?.statusCode === 410 || err?.statusCode === 404) {
          await repositories.pushSubscriptions.delete(subs[i].endpoint);
        }
      }
    }
  },

  /** Broadcast to multiple users */
  async sendToUsers(userIds: string[], payload: { title: string; body: string; url?: string }) {
    await Promise.allSettled(userIds.map((id) => this.sendToUser(id, payload)));
  },
};
