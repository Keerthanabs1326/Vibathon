import { AppError } from "../errors/AppError.ts";
import { repositories } from "../models/index.ts";
import type { Event, EventRsvp, SafeUser } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { activityService } from "./activityService.ts";
import { notificationService } from "./notificationService.ts";

async function enrichEvent(event: Event, userId?: string) {
  const organizer = await repositories.users.findById(event.organizerId);
  const rsvps = await repositories.eventRsvps.listByEvent(event.id);
  const hasRsvped = userId
    ? !!(await repositories.eventRsvps.findByEventAndUser(event.id, userId))
    : false;
  return {
    ...event,
    organizerName: organizer?.name || "Unknown",
    rsvpCount: rsvps.length,
    hasRsvped,
  };
}

export const eventService = {
  async list(userId?: string) {
    const all = await repositories.events.list();
    const sorted = all.sort((a, b) => (a.date > b.date ? 1 : -1));
    return Promise.all(sorted.map((e) => enrichEvent(e, userId)));
  },

  async create(
    user: SafeUser,
    input: {
      title: string;
      description: string;
      date: string;
      type: Event["type"];
      link: string;
    },
  ) {
    if (user.role.toLowerCase() !== "alumni" && user.role.toLowerCase() !== "admin") {
      throw new AppError("Only alumni and admins can create events", 403);
    }

    const event: Event = {
      id: createId("event"),
      organizerId: user.id,
      title: input.title,
      description: input.description,
      date: input.date,
      type: input.type,
      link: input.link,
      createdAt: nowIso(),
    };

    await repositories.events.create(event);

    await activityService.record({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      message: `scheduled event: ${event.title}.`,
      entityType: "event",
      entityId: event.id,
    });

    // Notify all students about the new event
    const users = await repositories.users.list();
    const students = users.filter((u) => u.role === "student");
    await Promise.all(
      students.map((s) =>
        notificationService.create({
          userId: s.id,
          type: "event",
          title: "New event scheduled",
          message: `${user.name} scheduled "${event.title}" on ${new Date(event.date).toLocaleDateString()}.`,
          entityType: "event",
          entityId: event.id,
        }),
      ),
    );

    return enrichEvent(event, user.id);
  },

  async rsvp(user: SafeUser, eventId: string) {
    const event = await repositories.events.findById(eventId);
    if (!event) throw new AppError("Event not found", 404);

    const existing = await repositories.eventRsvps.findByEventAndUser(eventId, user.id);
    if (existing) throw new AppError("Already RSVPed to this event", 400);

    const rsvp: EventRsvp = {
      id: createId("rsvp"),
      eventId,
      userId: user.id,
      createdAt: nowIso(),
    };

    await repositories.eventRsvps.create(rsvp);

    // Notify organizer
    await notificationService.create({
      userId: event.organizerId,
      type: "event",
      title: "New RSVP",
      message: `${user.name} RSVPed to "${event.title}".`,
      entityType: "event",
      entityId: eventId,
    });

    return enrichEvent(event, user.id);
  },

  async cancelRsvp(user: SafeUser, eventId: string) {
    const existing = await repositories.eventRsvps.findByEventAndUser(eventId, user.id);
    if (!existing) throw new AppError("No RSVP found", 404);
    await repositories.eventRsvps.delete(existing.id);
    const event = await repositories.events.findById(eventId);
    if (!event) throw new AppError("Event not found", 404);
    return enrichEvent(event, user.id);
  },

  async getParticipants(user: SafeUser, eventId: string) {
    const event = await repositories.events.findById(eventId);
    if (!event) throw new AppError("Event not found", 404);

    // Only organizer or admin can see participants
    if (event.organizerId !== user.id && user.role.toLowerCase() !== "admin") {
      throw new AppError("Forbidden", 403);
    }

    const rsvps = await repositories.eventRsvps.listByEvent(eventId);
    const users = await repositories.users.list();
    const userMap = new Map(users.map((u) => [u.id, u]));

    return rsvps.map((r) => {
      const u = userMap.get(r.userId);
      return {
        userId: r.userId,
        name: u?.name || "Unknown",
        email: u?.email || "",
        role: u?.role || "student",
        rsvpedAt: r.createdAt,
      };
    });
  },
};
