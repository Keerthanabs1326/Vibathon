import { Router } from "express";
import { dashboardController } from "../controllers/dashboardController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createDashboardRouter() {
  const router = Router();
  router.use(authGuard);
  router.get("/dashboard/overview", asyncHandler(dashboardController.overview));
  router.get("/admin/stats", requireRole("admin"), asyncHandler(dashboardController.adminStats));
  router.get("/admin/student-profiles", requireRole("admin"), asyncHandler(dashboardController.adminStudentProfiles));
  return router;
}
