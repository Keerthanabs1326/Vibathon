import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError.ts";
import { repositories } from "../models/index.ts";
import type { AlumniProfile, Role, SafeUser, StudentProfile, User } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { emailService } from "./emailService.ts";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

const supabaseAdmin = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null;

function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    avatarColor: user.avatarColor,
    headline: user.headline,
  };
}

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
    role: Role;
    /** Alumni-specific fields */
    graduationYear?: number;
    branch?: string;
    rollNumber?: string;
  }) {
    const existing = await repositories.users.findByEmail(input.email);
    if (existing) throw new AppError("Email already exists", 400);

    if (!input.password || input.password.length < 6) {
      throw new AppError("Password must be at least 6 characters", 400);
    }

    let userId = createId("user");

    if (isSupabaseConfigured && supabaseAdmin) {
      const { data: authData, error } = await supabaseAdmin.auth.admin.createUser({
        email: input.email,
        password: input.password,
        email_confirm: true,
      });
      if (error) throw new AppError(`Supabase Error: ${error.message}`, 400);
      userId = authData.user.id;
    }

    const role = input.role.toLowerCase() as Role;

    const user: User = {
      id: userId,
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: await bcrypt.hash(input.password, 10),
      role,
      createdAt: nowIso(),
      avatarColor: role === "alumni" ? "bg-violet-500" : role === "admin" ? "bg-rose-500" : "bg-blue-500",
      headline:
        role === "alumni"
          ? "Alumni"
          : role === "admin"
          ? "Institution Admin"
          : "Student",
    };

    await repositories.users.create(user);

    if (role === "student") {
      const profile: StudentProfile = {
        userId: user.id,
        branch: "",
        cgpa: null,
        skills: [],
        resumeText: "",
        targetRole: "Software Engineer",
        graduationYear: new Date().getFullYear() + 4,
        onboardingStatus: "pending",
      };
      await repositories.studentProfiles.upsert(profile);
      emailService.sendWelcomeEmail(user.email, user.name, "student").catch(console.error);
    } else if (role === "alumni") {
      const alumniProfile: AlumniProfile = {
        userId: user.id,
        graduationYear: input.graduationYear || new Date().getFullYear(),
        branch: input.branch || "",
        rollNumber: input.rollNumber || null,
        currentCompany: null,
        currentRole: null,
        location: null,
        higherEducationInstitution: null,
        domain: "",
        skills: [],
        bio: null,
        linkedinUrl: null,
        isVerified: false,
        successStory: null,
        achievements: null,
      };
      await repositories.alumniProfiles.upsert(alumniProfile);
      emailService.sendWelcomeEmail(user.email, user.name, "alumni").catch(console.error);
    }

    return toSafeUser(user);
  },

  async login(email: string, password: string) {
    const user = await repositories.users.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError("Invalid email or password", 401);
    }
    return toSafeUser(user);
  },

  async getCurrentUser(userId: string) {
    const user = await repositories.users.findById(userId);
    if (!user) throw new AppError("User not found", 404);
    return toSafeUser(user);
  },
};
