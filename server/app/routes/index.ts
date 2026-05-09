import { Router } from "express";
import { createAiRouter } from "./aiRoutes.ts";
import { createAuthRouter } from "./authRoutes.ts";
import { createDashboardRouter } from "./dashboardRoutes.ts";
import { createEventRouter } from "./eventRoutes.ts";
import { createNotificationRouter } from "./notificationRoutes.ts";
import { createProfileRouter } from "./profileRoutes.ts";
import { createAcademicRouter } from "./academicRoutes.ts";
import { createAlumniRouter } from "./alumniRoutes.ts";
import { createMentorshipRouter } from "./mentorshipRoutes.ts";
import { createOpportunityRouter } from "./opportunityRoutes.ts";
import { createChatRouter } from "./chatRoutes.ts";
import { createPushRouter } from "./pushRoutes.ts";

export function createApiRouter() {
  const router = Router();

  router.use("/auth", createAuthRouter());
  router.use("/", createProfileRouter());
  router.use("/", createAlumniRouter());
  router.use("/", createMentorshipRouter());
  router.use("/", createOpportunityRouter());
  router.use("/", createEventRouter());
  router.use("/", createDashboardRouter());
  router.use("/", createNotificationRouter());
  router.use("/", createAiRouter());
  router.use("/", createAcademicRouter());
  router.use("/", createChatRouter());
  router.use("/", createPushRouter());

  return router;
}
