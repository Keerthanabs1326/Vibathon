import { Router } from "express";
import { authController } from "../controllers/authController.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";
import { authGuard } from "../middleware/auth.ts";
import { validateBody } from "../middleware/validate.ts";
import { loginValidator, registerValidator } from "../validation/validators.ts";

export function createAuthRouter() {
  const router = Router();
  router.post("/register", validateBody(registerValidator), asyncHandler(authController.register));
  router.post("/login", validateBody(loginValidator), asyncHandler(authController.login));
  router.post("/logout", asyncHandler(authController.logout));
  router.get("/me", authGuard, asyncHandler(authController.me));
  return router;
}
