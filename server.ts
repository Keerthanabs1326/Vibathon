import dotenv from "dotenv";
import express from "express";
import { createServer as createHttpServer } from "http";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createApiRouter } from "./server/app/routes/index.ts";
import { errorHandler, notFoundHandler } from "./server/app/middleware/errorHandler.ts";
import { initPostgresDb } from "./server/pg.ts";
import { createWsServer } from "./server/app/services/wsManager.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: ".env.local" });
dotenv.config();

async function startServer() {
  await initPostgresDb();

  const app = express();
  app.set("trust proxy", 1);
  const PORT = Number(process.env.PORT) || 3000;

  // Middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Prevent breaking Vite in dev
  }));
  app.use(cors({ origin: process.env.APP_URL || "http://localhost:3000", credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 auth requests per windowMs
    message: { message: "Too many requests from this IP, please try again later." },
  });
  app.use("/api/auth", authLimiter);

  // API Routes
  app.use("/api", createApiRouter());

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  // Create HTTP server and attach WebSocket
  const httpServer = createHttpServer(app);
  createWsServer(httpServer);

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket: ws://localhost:${PORT}/ws`);
    console.log(`Gemini API: ${process.env.GEMINI_API_KEY?.trim() ? "configured" : "not configured"}`);
  });
}

startServer();
