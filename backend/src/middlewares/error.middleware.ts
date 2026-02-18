import { Request, Response, NextFunction } from "express";
import { logger } from "../config/logger";
import { sendError } from "../utils/response.util";

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational
    ? err.message
    : "An unexpected error occurred";

  logger.error(
    `[${req.method}] ${req.path} >> StatusCode:: ${statusCode}, Message:: ${err.message}`,
  );

  if (process.env.NODE_ENV === "development") {
    logger.error(err.stack);
  }

  sendError({
    res,
    statusCode,
    title: statusCode === 500 ? "Internal Server Error" : "Request Error",
    message,
  });
};

export const notFound = (req: Request, res: Response): void => {
  sendError({
    res,
    statusCode: 404,
    title: "Not Found",
    message: `Route ${req.originalUrl} not found`,
  });
};

export const createError = (message: string, statusCode: number): AppError => {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};
