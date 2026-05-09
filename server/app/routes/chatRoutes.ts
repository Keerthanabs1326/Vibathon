import { Router } from "express";
import { chatController } from "../controllers/chatController.ts";
import { authGuard } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

export function createChatRouter() {
  const router = Router();
  router.use(authGuard);

  router.get("/chat/conversations", asyncHandler(chatController.listConversations));
  router.get("/chat/unread", asyncHandler(chatController.unreadCount));
  router.get("/chat/:userId", asyncHandler(chatController.getMessages));
  router.post("/chat", asyncHandler(chatController.sendMessage));

  return router;
}
