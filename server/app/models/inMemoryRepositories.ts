import type {
  ActivityRepository,
  AlumniProfileRepository,
  BatchRepository,
  ChatMessageRepository,
  DepartmentRepository,
  EventRepository,
  EventRsvpRepository,
  MentorshipRepository,
  NotificationRepository,
  OpportunityRepository,
  PushSubscriptionRepository,
  StudentProfileRepository,
  UserRepository,
} from "./repositoryTypes.ts";
import type {
  Activity,
  AlumniProfile,
  Batch,
  ChatMessage,
  Department,
  Event,
  EventRsvp,
  MentorshipRequest,
  Notification,
  Opportunity,
  PushSubscription,
  StudentProfile,
  User,
} from "../types/domain.ts";
import {
  seedUsers,
  seedAlumniProfiles,
  seedStudentProfiles,
  seedOpportunities,
  seedEvents,
  seedEventRsvps,
  seedMentorships,
  seedNotifications,
  seedActivities,
  seedBatches,
} from "./seedData.ts";

// ── Seed data ──────────────────────────────────────────────────────────────────
// Demo credentials:
//   shreyassamz15@gmail.com / 152004  (admin)
//   alumni@alumni.edu       / alumni123 (alumni)
//   student@alumni.edu      / student123 (student)
const users: User[]                       = [...seedUsers];
const studentProfiles: StudentProfile[]   = [...seedStudentProfiles];
const alumniProfiles: AlumniProfile[]     = [...seedAlumniProfiles];
const mentorshipRequests: MentorshipRequest[] = [...seedMentorships];
const opportunities: Opportunity[]        = [...seedOpportunities];
const events: Event[]                     = [...seedEvents];
const eventRsvps: EventRsvp[]             = [...seedEventRsvps];
const notifications: Notification[]       = [...seedNotifications];
const activities: Activity[]              = [...seedActivities];

const departments: Department[] = [
  { id: "dept_cv", name: "Civil Engineering", code: "E158CV", createdAt: "2026-05-01T00:00:00.000Z" },
  { id: "dept_cs", name: "Computer Science & Engineering", code: "E158CS", createdAt: "2026-05-01T00:00:00.000Z" },
  { id: "dept_ca", name: "Computer Science & Engineering (AI)", code: "E158CA", createdAt: "2026-05-01T00:00:00.000Z" },
  { id: "dept_cd", name: "Computer Science & Engineering (Data Science)", code: "E158CD", createdAt: "2026-05-01T00:00:00.000Z" },
  { id: "dept_ec", name: "Electronics & Communication Engineering", code: "E158EC", createdAt: "2026-05-01T00:00:00.000Z" },
  { id: "dept_is", name: "Information Science & Engineering", code: "E158IS", createdAt: "2026-05-01T00:00:00.000Z" },
  { id: "dept_me", name: "Mechanical Engineering", code: "E158ME", createdAt: "2026-05-01T00:00:00.000Z" },
];
const batches: Batch[] = [...seedBatches];
const chatMessages: ChatMessage[] = [];
const pushSubscriptions: PushSubscription[] = [];

// ── Repositories ───────────────────────────────────────────────────────────────
const userRepository: UserRepository = {
  findById: async (id) => users.find((u) => u.id === id),
  findByEmail: async (email) => users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
  list: async () => [...users],
  create: async (user) => { users.push(user); return user; },
  delete: async (id) => {
    const idx = users.findIndex((u) => u.id === id);
    if (idx >= 0) users.splice(idx, 1);
  },
};

const studentProfileRepository: StudentProfileRepository = {
  findByUserId: async (userId) => studentProfiles.find((p) => p.userId === userId),
  upsert: async (profile) => {
    const idx = studentProfiles.findIndex((p) => p.userId === profile.userId);
    if (idx >= 0) studentProfiles[idx] = profile; else studentProfiles.push(profile);
    return profile;
  },
  list: async () => [...studentProfiles],
};

const alumniProfileRepository: AlumniProfileRepository = {
  findByUserId: async (userId) => alumniProfiles.find((p) => p.userId === userId),
  upsert: async (profile) => {
    const idx = alumniProfiles.findIndex((p) => p.userId === profile.userId);
    if (idx >= 0) alumniProfiles[idx] = profile; else alumniProfiles.push(profile);
    return profile;
  },
  list: async () => [...alumniProfiles],
};

const mentorshipRepository: MentorshipRepository = {
  findById: async (id) => mentorshipRequests.find((r) => r.id === id),
  list: async () => [...mentorshipRequests],
  create: async (req) => { mentorshipRequests.push(req); return req; },
  update: async (req) => {
    const idx = mentorshipRequests.findIndex((r) => r.id === req.id);
    if (idx >= 0) mentorshipRequests[idx] = req;
    return req;
  },
};

const opportunityRepository: OpportunityRepository = {
  findById: async (id) => opportunities.find((o) => o.id === id),
  list: async () => [...opportunities],
  create: async (opp) => { opportunities.push(opp); return opp; },
  update: async (opp) => {
    const idx = opportunities.findIndex((o) => o.id === opp.id);
    if (idx >= 0) opportunities[idx] = opp;
    return opp;
  },
};

const eventRepository: EventRepository = {
  findById: async (id) => events.find((e) => e.id === id),
  list: async () => [...events],
  create: async (event) => { events.push(event); return event; },
  update: async (event) => {
    const idx = events.findIndex((e) => e.id === event.id);
    if (idx >= 0) events[idx] = event;
    return event;
  },
};

const eventRsvpRepository: EventRsvpRepository = {
  findByEventAndUser: async (eventId, userId) =>
    eventRsvps.find((r) => r.eventId === eventId && r.userId === userId),
  listByEvent: async (eventId) => eventRsvps.filter((r) => r.eventId === eventId),
  listByUser: async (userId) => eventRsvps.filter((r) => r.userId === userId),
  create: async (rsvp) => { eventRsvps.push(rsvp); return rsvp; },
  delete: async (id) => {
    const idx = eventRsvps.findIndex((r) => r.id === id);
    if (idx >= 0) eventRsvps.splice(idx, 1);
  },
};

const notificationRepository: NotificationRepository = {
  list: async () => [...notifications],
  create: async (n) => { notifications.push(n); return n; },
  update: async (n) => {
    const idx = notifications.findIndex((item) => item.id === n.id);
    if (idx >= 0) notifications[idx] = n;
    return n;
  },
};

const activityRepository: ActivityRepository = {
  list: async () => [...activities],
  create: async (a) => { activities.push(a); return a; },
};

const departmentRepository: DepartmentRepository = {
  findById: async (id) => departments.find((d) => d.id === id),
  list: async () => [...departments],
  create: async (d) => { departments.push(d); return d; },
  delete: async (id) => {
    const idx = departments.findIndex((d) => d.id === id);
    if (idx >= 0) departments.splice(idx, 1);
  },
};

const batchRepository: BatchRepository = {
  findById: async (id) => batches.find((b) => b.id === id),
  list: async () => [...batches],
  create: async (b) => { batches.push(b); return b; },
  update: async (b) => {
    const idx = batches.findIndex((item) => item.id === b.id);
    if (idx >= 0) batches[idx] = b;
    return b;
  },
  delete: async (id) => {
    const idx = batches.findIndex((b) => b.id === id);
    if (idx >= 0) batches.splice(idx, 1);
  },
};

const chatMessageRepository: ChatMessageRepository = {
  listByConversation: async (conversationId) =>
    chatMessages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1)),

  listConversationsForUser: async (userId) => {
    const ids = new Set<string>();
    for (const m of chatMessages) {
      if (m.senderId === userId || m.receiverId === userId) {
        ids.add(m.conversationId);
      }
    }
    return [...ids];
  },

  create: async (msg) => { chatMessages.push(msg); return msg; },

  markRead: async (conversationId, userId) => {
    for (const m of chatMessages) {
      if (m.conversationId === conversationId && m.receiverId === userId) {
        m.read = true;
      }
    }
  },

  unreadCount: async (userId) =>
    chatMessages.filter((m) => m.receiverId === userId && !m.read).length,
};

const pushSubscriptionRepository: PushSubscriptionRepository = {
  findByUser: async (userId) => pushSubscriptions.filter((s) => s.userId === userId),

  upsert: async (sub) => {
    const idx = pushSubscriptions.findIndex((s) => s.endpoint === sub.endpoint);
    if (idx >= 0) pushSubscriptions[idx] = sub;
    else pushSubscriptions.push(sub);
    return sub;
  },

  delete: async (endpoint) => {
    const idx = pushSubscriptions.findIndex((s) => s.endpoint === endpoint);
    if (idx >= 0) pushSubscriptions.splice(idx, 1);
  },
};

export const inMemoryRepositories = {
  users: userRepository,
  studentProfiles: studentProfileRepository,
  alumniProfiles: alumniProfileRepository,
  mentorships: mentorshipRepository,
  opportunities: opportunityRepository,
  events: eventRepository,
  eventRsvps: eventRsvpRepository,
  notifications: notificationRepository,
  activities: activityRepository,
  departments: departmentRepository,
  batches: batchRepository,
  chatMessages: chatMessageRepository,
  pushSubscriptions: pushSubscriptionRepository,
};
