import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.ts";

export type ValidationResult<T> = {
  value?: T;
  errors: string[];
};

export type Validator<T> = (payload: unknown) => ValidationResult<T>;

export function validateBody<T>(validator: Validator<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = validator(req.body);

    if (result.errors.length > 0) {
      return next(new AppError("Validation failed", 400, result.errors));
    }

    req.body = result.value;
    return next();
  };
}
