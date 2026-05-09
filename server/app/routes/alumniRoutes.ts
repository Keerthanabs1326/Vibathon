import { Router } from "express";
import { alumniController } from "../controllers/alumniController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createAlumniRouter() {
  const router = Router();
  router.use(authGuard);

  // All authenticated users can search and view alumni
  router.get("/alumni", asyncHandler(alumniController.search));
  router.get("/alumni/success-stories", asyncHandler(alumniController.successStories));
  router.get("/alumni/:alumniId", asyncHandler(alumniController.getById));

  // Global search (all authenticated users)
  router.get("/search", asyncHandler(alumniController.globalSearch));

  // Admin only
  router.post("/admin/alumni/:alumniId/verify", requireRole("admin"), asyncHandler(alumniController.verify));
  router.get("/admin/alumni/engagement", requireRole("admin"), asyncHandler(alumniController.engagementStats));
  router.get("/admin/alumni/export", requireRole("admin"), asyncHandler(alumniController.exportAlumni));
  router.post("/admin/outreach", requireRole("admin"), asyncHandler(alumniController.sendOutreach));

  return router;
}
