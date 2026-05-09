import { Router } from "express";
import { mentorshipController } from "../controllers/mentorshipController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createMentorshipRouter() {
  const router = Router();
  router.use(authGuard);

  router.get("/mentorships", asyncHandler(mentorshipController.listMine));
  router.post("/mentorships", requireRole("student"), asyncHandler(mentorshipController.send));
  router.patch("/mentorships/:id/respond", requireRole("alumni"), asyncHandler(mentorshipController.respond));
  router.patch("/mentorships/:id/complete", asyncHandler(mentorshipController.complete));

  // Admin
  router.get("/admin/mentorships", requireRole("admin"), asyncHandler(mentorshipController.listAll));

  return router;
}
