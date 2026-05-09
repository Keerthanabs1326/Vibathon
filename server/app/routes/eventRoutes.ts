import { Router } from "express";
import { eventController } from "../controllers/eventController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createEventRouter() {
  const router = Router();
  router.use(authGuard);

  router.get("/events", asyncHandler(eventController.list));
  router.post("/events", requireRole("alumni", "admin"), asyncHandler(eventController.create));
  router.post("/events/:id/rsvp", asyncHandler(eventController.rsvp));
  router.delete("/events/:id/rsvp", asyncHandler(eventController.cancelRsvp));
  router.get("/events/:id/participants", asyncHandler(eventController.participants));

  return router;
}
