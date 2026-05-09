import { repositories } from "../models/index.ts";
import type { SafeUser } from "../types/domain.ts";
import { activityService } from "./activityService.ts";
import { notificationService } from "./notificationService.ts";
import { alumniService } from "./alumniService.ts";

export const dashboardService = {
  async getOverview(user: SafeUser) {
    const recentActivity = await activityService.recent(8);
    const notifications = await notificationService.listForUser(user.id);
    const events = await repositories.events.list();

    const upcomingEvents = events
      .filter((e) => new Date(e.date) >= new Date())
      .sort((a, b) => (a.date > b.date ? 1 : -1))
      .slice(0, 3);

    if (user.role.toLowerCase() === "student") {
      const profile = await repositories.studentProfiles.findByUserId(user.id);
      const mentorships = await repositories.mentorships.list();
      const myMentorships = mentorships.filter((m) => m.studentId === user.id);
      const opportunities = await repositories.opportunities.list();

      return {
        role: user.role,
        kpis: {
          mentorshipsSent: myMentorships.length,
          activeMentorships: myMentorships.filter((m) => m.status === "accepted").length,
          openOpportunities: opportunities.filter((o) => o.status === "open").length,
          profileComplete: profile
            ? Math.round(
                ([
                  profile.branch,
                  profile.cgpa,
                  profile.skills.length > 0,
                  profile.resumeText,
                  profile.targetRole,
                ].filter(Boolean).length /
                  5) *
                  100,
              )
            : 0,
        },
        charts: {
          mentorshipStatus: [
            { name: "Pending", value: myMentorships.filter((m) => m.status === "pending").length },
            { name: "Accepted", value: myMentorships.filter((m) => m.status === "accepted").length },
            { name: "Completed", value: myMentorships.filter((m) => m.status === "completed").length },
            { name: "Declined", value: myMentorships.filter((m) => m.status === "declined").length },
          ].filter((d) => d.value > 0),
        },
        timeline: recentActivity.filter(
          (a) => a.actorId === user.id || a.entityType === "mentorship",
        ).slice(0, 6),
        notifications: notifications.slice(0, 6),
        events: upcomingEvents,
      };
    }

    if (user.role.toLowerCase() === "alumni") {
      const mentorships = await repositories.mentorships.list();
      const myMentorships = mentorships.filter((m) => m.alumniId === user.id);
      const myOpportunities = await repositories.opportunities.list().then((list) =>
        list.filter((o) => o.alumniId === user.id),
      );

      return {
        role: user.role,
        kpis: {
          mentorshipRequests: myMentorships.filter((m) => m.status === "pending").length,
          activeMentorships: myMentorships.filter((m) => m.status === "accepted").length,
          completedSessions: myMentorships.filter((m) => m.status === "completed").length,
          opportunitiesPosted: myOpportunities.length,
        },
        charts: {
          mentorshipStatus: [
            { name: "Pending", value: myMentorships.filter((m) => m.status === "pending").length },
            { name: "Accepted", value: myMentorships.filter((m) => m.status === "accepted").length },
            { name: "Completed", value: myMentorships.filter((m) => m.status === "completed").length },
          ].filter((d) => d.value > 0),
        },
        timeline: recentActivity.filter(
          (a) => a.actorId === user.id || a.entityType === "mentorship",
        ).slice(0, 8),
        notifications: notifications.slice(0, 6),
        events: upcomingEvents,
      };
    }

    // Admin
    const users = await repositories.users.list();
    const mentorships = await repositories.mentorships.list();
    const opportunities = await repositories.opportunities.list();
    const alumniProfiles = await repositories.alumniProfiles.list();

    return {
      role: user.role,
      kpis: {
        totalUsers: users.length,
        totalAlumni: users.filter((u) => u.role === "alumni").length,
        pendingVerifications: alumniProfiles.filter((p) => !p.isVerified).length,
        totalMentorships: mentorships.length,
      },
      charts: {
        mentorshipStatus: [
          { name: "Pending", value: mentorships.filter((m) => m.status === "pending").length },
          { name: "Accepted", value: mentorships.filter((m) => m.status === "accepted").length },
          { name: "Completed", value: mentorships.filter((m) => m.status === "completed").length },
          { name: "Declined", value: mentorships.filter((m) => m.status === "declined").length },
        ].filter((d) => d.value > 0),
        opportunitiesByType: (() => {
          const counts: Record<string, number> = {};
          for (const o of opportunities) {
            counts[o.type] = (counts[o.type] || 0) + 1;
          }
          return Object.entries(counts).map(([name, value]) => ({ name, value }));
        })(),
      },
      timeline: recentActivity,
      notifications: notifications.slice(0, 8),
      pendingVerifications: alumniProfiles
        .filter((p) => !p.isVerified)
        .slice(0, 10)
        .map(async (p) => {
          const u = await repositories.users.findById(p.userId);
          return { ...p, name: u?.name || "Unknown", email: u?.email || "" };
        }),
    };
  },

  async getAdminStats() {
    const users = await repositories.users.list();
    const mentorships = await repositories.mentorships.list();
    const opportunities = await repositories.opportunities.list();
    const events = await repositories.events.list();
    const alumniProfiles = await repositories.alumniProfiles.list();

    return {
      studentsCount: { count: users.filter((u) => u.role === "student").length },
      alumniCount: { count: users.filter((u) => u.role === "alumni").length },
      verifiedAlumniCount: { count: alumniProfiles.filter((p) => p.isVerified).length },
      mentorshipsCount: { count: mentorships.length },
      opportunitiesCount: { count: opportunities.length },
      eventsCount: { count: events.length },
    };
  },
};
