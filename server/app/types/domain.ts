export type Role = "student" | "alumni" | "admin";

export type MentorshipStatus = "pending" | "accepted" | "declined" | "completed";

export type EventType = "webinar" | "talk" | "workshop" | "reunion" | "collaboration";

export type NotificationType = "mentorship" | "event" | "opportunity" | "system";

export type OpportunityType = "Full-time" | "Internship" | "Referral" | "Project";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
  avatarColor: string;
  headline: string;
  isDemo?: boolean;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  avatarColor: string;
  headline: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  createdAt: string;
}

export interface Batch {
  id: string;
  departmentId: string;
  startYear: number;
  endYear: number;
  status: "active" | "archived";
}

export interface StudentProfile {
  userId: string;
  usn?: string | null;
  batchId?: string | null;
  departmentId?: string | null;
  branch?: string | null;
  cgpa?: number | null;
  onboardingStatus?: "pending" | "onboarded";
  skills: string[];
  resumeText: string;
  resumeFileName?: string;
  targetRole: string;
  graduationYear: number;
}

export interface AlumniProfile {
  userId: string;
  graduationYear: number;
  branch: string;
  rollNumber?: string | null;
  currentCompany?: string | null;
  currentRole?: string | null;
  location?: string | null;
  higherEducationInstitution?: string | null;
  domain: string;
  skills: string[];
  bio?: string | null;
  linkedinUrl?: string | null;
  isVerified: boolean;
  verifiedAt?: string | null;
  successStory?: string | null;
  achievements?: string | null;
}

/** A mentorship request from a student to an alumni */
export interface MentorshipRequest {
  id: string;
  studentId: string;
  alumniId: string;
  message: string;
  status: MentorshipStatus;
  scheduledAt?: string | null;
  sessionType?: "call" | "campus_visit" | "chat" | null;
  feedbackFromStudent?: string | null;
  feedbackFromAlumni?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** An opportunity posted by an alumni for students */
export interface Opportunity {
  id: string;
  alumniId: string;
  title: string;
  description: string;
  company: string;
  location: string;
  type: OpportunityType;
  skillsRequired: string[];
  status: "open" | "closed";
  createdAt: string;
  updatedAt: string;
  alumniName?: string;
}

export interface EventRsvp {
  id: string;
  eventId: string;
  userId: string;
  createdAt: string;
}

export interface Event {
  id: string;
  organizerId: string;
  title: string;
  description: string;
  date: string;
  type: EventType;
  link: string;
  createdAt: string;
  organizerName?: string;
  rsvpCount?: number;
  hasRsvped?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  entityType?: "mentorship" | "event" | "opportunity" | "system";
  entityId?: string;
}

export interface Activity {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  message: string;
  createdAt: string;
  entityType: "mentorship" | "system" | "opportunity" | "event" | "profile" | "batch" | "department";
  entityId?: string;
}

export interface ResumeAnalysis {
  extractedSkills: string[];
  score: number;
  suggestions: string[];
  summary: string;
}

export interface AlumniMatchResult {
  alumniId: string;
  score: number;
  reasons: string[];
}

/** A direct message between two users */
export interface ChatMessage {
  id: string;
  conversationId: string; // sorted "userId1_userId2"
  senderId: string;
  receiverId: string;
  text: string;
  read: boolean;
  createdAt: string;
}

/** Browser push subscription stored per user */
export interface PushSubscription {
  id: string;
  userId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  createdAt: string;
}
