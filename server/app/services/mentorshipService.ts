import { AppError } from "../errors/AppError.ts";
import { repositories } from "../models/index.ts";
import type { MentorshipRequest, MentorshipStatus, SafeUser } from "../types/domain.ts";
import { createId } from "../utils/id.ts";
import { nowIso } from "../utils/time.ts";
import { activityService } from "./activityService.ts";
import { notificationService } from "./notificationService.ts";
import { emailService } from "./emailService.ts";

async function enrichRequest(req: MentorshipRequest) {
  const student = await repositories.users.findById(req.studentId);
  const alumni = await repositories.users.findById(req.alumniId);
  const alumniProfile = await repositories.alumniProfiles.findByUserId(req.alumniId);
  return {
    ...req,
    studentName: student?.name || "Unknown Student",
    studentEmail: student?.email || "",
    alumniName: alumni?.name || "Unknown Alumni",
    alumniCurrentRole: alumniProfile?.currentRole || "",
    alumniCurrentCompany: alumniProfile?.currentCompany || "",
  };
}

export const mentorshipService = {
  /** Student sends a mentorship request to an alumni */
  async sendRequest(
    student: SafeUser,
    input: { alumniId: string; message: string; sessionType?: "call" | "campus_visit" | "chat" },
  ) {
    if (student.role.toLowerCase() !== "student") {
      throw new AppError("Only students can send mentorship requests", 403);
    }

    const alumniUser = await repositories.users.findById(input.alumniId);
    if (!alumniUser || alumniUser.role.toLowerCase() !== "alumni") {
      throw new AppError("Alumni not found", 404);
    }

    const alumniProfile = await repositories.alumniProfiles.findByUserId(input.alumniId);
    if (!alumniProfile?.isVerified) {
      throw new AppError("This alumni has not been verified yet", 400);
    }

    // Prevent duplicate pending requests
    const existing = await repositories.mentorships.list();
    const duplicate = existing.find(
      (r) =>
        r.studentId === student.id &&
        r.alumniId === input.alumniId &&
        r.status === "pending",
    );
    if (duplicate) throw new AppError("You already have a pending request with this alumni", 400);

    const request: MentorshipRequest = {
      id: createId("mentorship"),
      studentId: student.id,
      alumniId: input.alumniId,
      message: input.message,
      status: "pending",
      sessionType: input.sessionType || "call",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    await repositories.mentorships.create(request);

    await notificationService.create({
      userId: input.alumniId,
      type: "mentorship",
      title: "New mentorship request",
      message: `${student.name} has sent you a mentorship request.`,
      entityType: "mentorship",
      entityId: request.id,
    });

    emailService
      .sendMentorshipRequestEmail(alumniUser.email, alumniUser.name, student.name, input.message)
      .catch(console.error);

    await activityService.record({
      actorId: student.id,
      actorName: student.name,
      actorRole: student.role,
      message: `sent a mentorship request to ${alumniUser.name}.`,
      entityType: "mentorship",
      entityId: request.id,
    });

    return enrichRequest(request);
  },

  /** Alumni responds to a request */
  async respond(
    alumni: SafeUser,
    requestId: string,
    status: "accepted" | "declined",
    scheduledAt?: string,
  ) {
    if (alumni.role.toLowerCase() !== "alumni") {
      throw new AppError("Only alumni can respond to mentorship requests", 403);
    }

    const request = await repositories.mentorships.findById(requestId);
    if (!request) throw new AppError("Request not found", 404);
    if (request.alumniId !== alumni.id) throw new AppError("Forbidden", 403);
    if (request.status !== "pending") throw new AppError("Request already responded to", 400);

    const updated: MentorshipRequest = {
      ...request,
      status,
      scheduledAt: status === "accepted" ? (scheduledAt || null) : null,
      updatedAt: nowIso(),
    };

    await repositories.mentorships.update(updated);

    const studentUser = await repositories.users.findById(request.studentId);
    if (studentUser) {
      await notificationService.create({
        userId: request.studentId,
        type: "mentorship",
        title: `Mentorship request ${status}`,
        message: `${alumni.name} has ${status} your mentorship request.`,
        entityType: "mentorship",
        entityId: request.id,
      });

      emailService
        .sendMentorshipResponseEmail(
          studentUser.email,
          studentUser.name,
          alumni.name,
          status === "accepted",
        )
        .catch(console.error);
    }

    await activityService.record({
      actorId: alumni.id,
      actorName: alumni.name,
      actorRole: alumni.role,
      message: `${status} a mentorship request from ${studentUser?.name || "a student"}.`,
      entityType: "mentorship",
      entityId: request.id,
    });

    return enrichRequest(updated);
  },

  /** Mark a session as completed and optionally add feedback */
  async complete(
    user: SafeUser,
    requestId: string,
    feedback: string,
  ) {
    const request = await repositories.mentorships.findById(requestId);
    if (!request) throw new AppError("Request not found", 404);
    if (request.status !== "accepted") throw new AppError("Only accepted sessions can be completed", 400);

    const isStudent = user.role.toLowerCase() === "student" && request.studentId === user.id;
    const isAlumni = user.role.toLowerCase() === "alumni" && request.alumniId === user.id;
    if (!isStudent && !isAlumni) throw new AppError("Forbidden", 403);

    const updated: MentorshipRequest = {
      ...request,
      status: "completed",
      feedbackFromStudent: isStudent ? feedback : request.feedbackFromStudent,
      feedbackFromAlumni: isAlumni ? feedback : request.feedbackFromAlumni,
      updatedAt: nowIso(),
    };

    await repositories.mentorships.update(updated);
    return enrichRequest(updated);
  },

  /** List requests for the current user (student sees their sent, alumni sees received) */
  async listForUser(user: SafeUser) {
    const all = await repositories.mentorships.list();
    const mine =
      user.role.toLowerCase() === "student"
        ? all.filter((r) => r.studentId === user.id)
        : all.filter((r) => r.alumniId === user.id);

    return Promise.all(mine.map(enrichRequest));
  },

  /** Admin: list all mentorship requests */
  async listAll(admin: SafeUser) {
    if (admin.role.toLowerCase() !== "admin") throw new AppError("Forbidden", 403);
    const all = await repositories.mentorships.list();
    return Promise.all(all.map(enrichRequest));
  },
};
