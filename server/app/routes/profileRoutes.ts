import { Router } from "express";
import multer from "multer";
import { profileController } from "../controllers/profileController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf" && file.originalname.toLowerCase().endsWith(".pdf")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF resumes are supported"));
    }
  },
});

export function createProfileRouter() {
  const router = Router();
  router.use(authGuard);
  router.get("/profile", asyncHandler(profileController.getProfile));
  router.put("/profile/student", requireRole("student"), asyncHandler(profileController.updateStudentProfile));
  router.put("/profile/alumni", requireRole("alumni"), asyncHandler(profileController.updateAlumniProfile));
  router.post("/profile/resume", requireRole("student"), upload.single("resume"), asyncHandler(profileController.updateResume));
  return router;
}
