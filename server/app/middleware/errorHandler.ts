import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.ts";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      details: error.details,
    });
  }

  console.error("Unhandled server error:", error);

  return res.status(500).json({
    message: "Internal server error",
  });
}
