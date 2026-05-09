import { repositories } from "../models/index.ts";
import type { Batch, Department, SafeUser, StudentProfile, User } from "../types/domain.ts";
import { AppError } from "../errors/AppError.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { emailService } from "./emailService.ts";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import * as xlsx from "xlsx";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

const supabaseAdmin = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null;

export const academicService = {
  async listDepartments(): Promise<Department[]> {
    return repositories.departments.list();
  },

  async createDepartment(admin: SafeUser, data: { name: string; code: string }): Promise<Department> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    const dept: Department = {
      id: createId("dept"),
      name: data.name,
      code: data.code.toUpperCase(),
      createdAt: nowIso(),
    };
    return repositories.departments.create(dept);
  },

  async deleteDepartment(admin: SafeUser, id: string): Promise<void> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    await repositories.departments.delete(id);
  },

  async listBatches(): Promise<Batch[]> {
    return repositories.batches.list();
  },

  async createBatch(admin: SafeUser, data: { departmentId: string; startYear: number; endYear: number }): Promise<Batch> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    const batch: Batch = {
      id: createId("batch"),
      departmentId: data.departmentId,
      startYear: data.startYear,
      endYear: data.endYear,
      status: "active",
    };
    return repositories.batches.create(batch);
  },

  async deleteBatch(admin: SafeUser, id: string): Promise<void> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    await repositories.batches.delete(id);
  },

  async bulkUploadStudents(
    admin: SafeUser,
    departmentId: string,
    batchId: string,
    fileBuffer: Buffer,
  ): Promise<{ successCount: number; errors: string[] }> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);

    const workbook = xlsx.read(fileBuffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json<{ Name: string; Email: string; USN: string }>(sheet);

    let successCount = 0;
    const errors: string[] = [];

    for (const row of rows) {
      if (!row.Name || !row.Email || !row.USN) {
        errors.push(`Row missing required fields: ${JSON.stringify(row)}`);
        continue;
      }

      const existing = await repositories.users.findByEmail(row.Email);
      if (existing) { errors.push(`Email already exists: ${row.Email}`); continue; }

      const generatedPassword = Math.random().toString(36).slice(-8) + "X!";
      let userId = createId("user");

      if (isSupabaseConfigured && supabaseAdmin) {
        const { data: authData, error } = await supabaseAdmin.auth.admin.createUser({
          email: row.Email,
          password: generatedPassword,
          email_confirm: true,
        });
        if (error) { errors.push(`Supabase error for ${row.Email}: ${error.message}`); continue; }
        userId = authData.user.id;
      }

      const user: User = {
        id: userId,
        name: row.Name,
        email: row.Email.toLowerCase(),
        passwordHash: await bcrypt.hash(generatedPassword, 10),
        role: "student",
        createdAt: nowIso(),
        avatarColor: "bg-blue-500",
        headline: "Student",
      };

      const profile: StudentProfile = {
        userId,
        usn: row.USN,
        departmentId,
        batchId,
        onboardingStatus: "pending",
        skills: [],
        resumeText: "",
        targetRole: "",
        graduationYear: new Date().getFullYear() + 4,
      };

      try {
        await repositories.users.create(user);
        await repositories.studentProfiles.upsert(profile);
        successCount++;
        emailService.sendWelcomeEmail(user.email, user.name, "student").catch(console.error);
      } catch (err: any) {
        errors.push(`Failed to process ${row.Email}: ${err.message}`);
      }
    }

    return { successCount, errors };
  },

  async deleteStudent(admin: SafeUser, userId: string): Promise<void> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    await repositories.users.delete?.(userId);
  },

  async toggleStudentStatus(admin: SafeUser, userId: string, status: "pending" | "onboarded"): Promise<StudentProfile> {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    const profile = await repositories.studentProfiles.findByUserId(userId);
    if (!profile) throw new AppError("Profile not found", 404);
    return repositories.studentProfiles.upsert({ ...profile, onboardingStatus: status });
  },
};
