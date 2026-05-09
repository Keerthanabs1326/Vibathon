import { Router } from "express";
import { pushController } from "../controllers/pushController.ts";
import { authGuard } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createPushRouter() {
  const router = Router();

  // Public — needed before auth to get VAPID key for SW registration
  router.get("/push/vapid-key", asyncHandler(pushController.getPublicKey));

  router.use(authGuard);
  router.post("/push/subscribe", asyncHandler(pushController.subscribe));
  router.post("/push/unsubscribe", asyncHandler(pushController.unsubscribe));

  return router;
}
