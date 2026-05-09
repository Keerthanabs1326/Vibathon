import { Router } from "express";
import { aiController } from "../controllers/aiController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createAiRouter() {
  const router = Router();
  router.use(authGuard);
  router.post("/ai/resume/analyze", requireRole("student", "alumni"), asyncHandler(aiController.analyzeResume));
  router.post("/ai/alumni/match", requireRole("student"), asyncHandler(aiController.matchAlumni));
  return router;
}
