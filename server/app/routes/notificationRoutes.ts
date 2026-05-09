import { Router } from "express";
import { notificationController } from "../controllers/notificationController.ts";
import { authGuard } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createNotificationRouter() {
  const router = Router();
  router.use(authGuard);
  router.get("/notifications", asyncHandler(notificationController.list));
  router.post("/notifications/read", asyncHandler(notificationController.markRead));
  return router;
}
