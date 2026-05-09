import { Router } from "express";
import { opportunityController } from "../controllers/opportunityController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createOpportunityRouter() {
  const router = Router();
  router.use(authGuard);

  router.get("/opportunities", asyncHandler(opportunityController.list));
  router.post("/opportunities", requireRole("alumni"), asyncHandler(opportunityController.create));
  router.get("/opportunities/mine", requireRole("alumni"), asyncHandler(opportunityController.listMine));
  router.patch("/opportunities/:id/close", requireRole("alumni"), asyncHandler(opportunityController.close));

  return router;
}
