import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError.ts";
import { repositories } from "../models/index.ts";
import type { Role, SafeUser } from "../types/domain.ts";

// Removed legacy JWT_SECRET check since we use Supabase Auth for production
const JWT_SECRET = process.env.JWT_SECRET || "development-fallback-secret-key-123456";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

import { createClient } from "@supabase/supabase-js";
const supabaseAdmin = isSupabaseConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null;

type AuthToken = {
  userId?: string; // Custom token
};

async function toSafeUser(userId: string): Promise<SafeUser> {
  const user = await repositories.users.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    avatarColor: user.avatarColor,
    headline: user.headline,
  };
}

export function signAuthToken(userId: string) {
  return jwt.sign({ userId } satisfies AuthToken, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export async function authGuard(req: Request, _res: Response, next: NextFunction) {
  // Try Bearer token first (Supabase), fallback to cookie (Custom Auth)
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
  const token = bearerToken || req.cookies.token;

  if (!token) {
    return next(new AppError("Authentication required", 401));
  }

  try {
    let userId: string;

    if (bearerToken && isSupabaseConfigured && supabaseAdmin) {
      // Securely verify token against Supabase API directly (No JWT Secret needed)
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (error || !data.user) throw new Error("Invalid Supabase token");
      userId = data.user.id;
    } else {
      // Fallback: Verify local dev cookie
      const payload = jwt.verify(token, JWT_SECRET) as AuthToken;
      if (!payload.userId) throw new Error("No user ID in token");
      userId = payload.userId;
    }
    
    req.authUser = await toSafeUser(userId);
    return next();
  } catch (err) {
    console.error("Auth Error:", err);
    return next(new AppError("Invalid session", 401));
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return next(new AppError("Authentication required", 401));
    }

    const userRole = req.authUser.role.toLowerCase();
    const allowedRoles = roles.map((r) => r.toLowerCase());

    if (!allowedRoles.includes(userRole)) {
      return next(new AppError("You do not have permission to perform this action", 403));
    }

    return next();
  };
}
