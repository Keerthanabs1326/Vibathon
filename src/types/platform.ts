export type Role = "student" | "alumni" | "admin";

export type MentorshipStatus = "pending" | "accepted" | "declined" | "completed";

export type EventType = "webinar" | "talk" | "workshop" | "reunion" | "collaboration";

export type OpportunityType = "Full-time" | "Internship" | "Referral" | "Project";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  avatarColor: string;
  headline: string;
}

export interface StudentProfile extends User {
  branch: string;
  cgpa: number | null;
  skills: string;
  resumeText: string;
  resumeFileName?: string;
  targetRole: string;
  graduationYear: number;
  onboardingStatus?: "pending" | "onboarded";
}

export interface AlumniProfile extends User {
  graduationYear: number;
  branch: string;
  rollNumber?: string | null;
  currentCompany?: string | null;
  currentRole?: string | null;
  location?: string | null;
  higherEducationInstitution?: string | null;
  domain: string;
  skills: string;
  bio?: string | null;
  linkedinUrl?: string | null;
  isVerified: boolean;
  verifiedAt?: string | null;
  successStory?: string | null;
  achievements?: string | null;
}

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
  studentName?: string;
  studentEmail?: string;
  alumniName?: string;
  alumniCurrentRole?: string;
  alumniCurrentCompany?: string;
}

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

export interface EventItem {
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

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: "mentorship" | "event" | "opportunity" | "system";
}

export interface ActivityItem {
  id: string;
  actorName: string;
  actorRole: Role;
  message: string;
  createdAt: string;
  entityType: "mentorship" | "opportunity" | "event" | "profile" | "system";
}

export interface ResumeAnalysis {
  extractedSkills: string[];
  score: number;
  suggestions: string[];
  summary: string;
}

export interface AlumniMatch {
  alumniId: string;
  score: number;
  reasons: string[];
  name?: string;
  currentRole?: string;
  currentCompany?: string;
  domain?: string;
  location?: string;
  skills?: string[];
}

export interface DashboardOverview {
  role: Role;
  kpis: Record<string, number>;
  charts: Record<string, { name: string; value: number }[]>;
  timeline: ActivityItem[];
  notifications: NotificationItem[];
  events?: EventItem[];
  pendingVerifications?: AlumniProfile[];
}

export interface AdminStudentProfile extends StudentProfile {
  userId?: string;
  usn?: string;
  semester?: number;
}
