import type {
  Activity,
  AlumniProfile,
  Batch,
  Department,
  Event,
  EventRsvp,
  MentorshipRequest,
  Notification,
  Opportunity,
  StudentProfile,
  User,
} from "../types/domain.ts";

export interface UserRepository {
  findById(id: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<User | undefined>;
  list(): Promise<User[]>;
  create(user: User): Promise<User>;
  delete?(id: string): Promise<void>;
}

export interface StudentProfileRepository {
  findByUserId(userId: string): Promise<StudentProfile | undefined>;
  upsert(profile: StudentProfile): Promise<StudentProfile>;
  list(): Promise<StudentProfile[]>;
}

export interface AlumniProfileRepository {
  findByUserId(userId: string): Promise<AlumniProfile | undefined>;
  upsert(profile: AlumniProfile): Promise<AlumniProfile>;
  list(): Promise<AlumniProfile[]>;
}

export interface MentorshipRepository {
  findById(id: string): Promise<MentorshipRequest | undefined>;
  list(): Promise<MentorshipRequest[]>;
  create(req: MentorshipRequest): Promise<MentorshipRequest>;
  update(req: MentorshipRequest): Promise<MentorshipRequest>;
}

export interface OpportunityRepository {
  findById(id: string): Promise<Opportunity | undefined>;
  list(): Promise<Opportunity[]>;
  create(opp: Opportunity): Promise<Opportunity>;
  update(opp: Opportunity): Promise<Opportunity>;
}

export interface EventRepository {
  findById(id: string): Promise<Event | undefined>;
  list(): Promise<Event[]>;
  create(event: Event): Promise<Event>;
  update(event: Event): Promise<Event>;
}

export interface EventRsvpRepository {
  findByEventAndUser(eventId: string, userId: string): Promise<EventRsvp | undefined>;
  listByEvent(eventId: string): Promise<EventRsvp[]>;
  listByUser(userId: string): Promise<EventRsvp[]>;
  create(rsvp: EventRsvp): Promise<EventRsvp>;
  delete(id: string): Promise<void>;
}

export interface NotificationRepository {
  list(): Promise<Notification[]>;
  create(notification: Notification): Promise<Notification>;
  update(notification: Notification): Promise<Notification>;
}

export interface ActivityRepository {
  list(): Promise<Activity[]>;
  create(activity: Activity): Promise<Activity>;
}

export interface DepartmentRepository {
  findById(id: string): Promise<Department | undefined>;
  list(): Promise<Department[]>;
  create(department: Department): Promise<Department>;
  delete(id: string): Promise<void>;
}

export interface BatchRepository {
  findById(id: string): Promise<Batch | undefined>;
  list(): Promise<Batch[]>;
  create(batch: Batch): Promise<Batch>;
  update(batch: Batch): Promise<Batch>;
  delete(id: string): Promise<void>;
}

export interface ChatMessageRepository {
  listByConversation(conversationId: string): Promise<import("../types/domain.ts").ChatMessage[]>;
  listConversationsForUser(userId: string): Promise<string[]>;
  create(msg: import("../types/domain.ts").ChatMessage): Promise<import("../types/domain.ts").ChatMessage>;
  markRead(conversationId: string, userId: string): Promise<void>;
  unreadCount(userId: string): Promise<number>;
}

export interface PushSubscriptionRepository {
  findByUser(userId: string): Promise<import("../types/domain.ts").PushSubscription[]>;
  upsert(sub: import("../types/domain.ts").PushSubscription): Promise<import("../types/domain.ts").PushSubscription>;
  delete(endpoint: string): Promise<void>;
}
