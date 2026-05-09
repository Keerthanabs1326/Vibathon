import { repositories } from "../models/index.ts";
import type { Activity } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";

export const activityService = {
  async record(input: Omit<Activity, "id" | "createdAt">) {
    return repositories.activities.create({
      ...input,
      id: createId("activity"),
      createdAt: nowIso(),
    });
  },

  async recent(limit = 10) {
    const list = await repositories.activities.list();
    return list
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, limit);
  },
};
