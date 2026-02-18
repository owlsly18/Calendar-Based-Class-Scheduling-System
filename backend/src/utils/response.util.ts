import { Response } from "express";

interface SuccessResponseOptions {
  res: Response;
  statusCode?: number;
  title: string;
  message: string;
  data?: unknown;
}

interface PaginatedResponseOptions {
  res: Response;
  statusCode?: number;
  title: string;
  message: string;
  data: unknown[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ErrorResponseOptions {
  res: Response;
  statusCode?: number;
  title: string;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}

export const sendSuccess = ({
  res,
  statusCode = 200,
  title,
  message,
  data,
}: SuccessResponseOptions): Response => {
  return res.status(statusCode).json({
    title,
    message,
    data: data ?? {},
  });
};

export const sendPaginated = ({
  res,
  statusCode = 200,
  title,
  message,
  data,
  pagination,
}: PaginatedResponseOptions): Response => {
  return res.status(statusCode).json({
    title,
    message,
    data,
    pagination,
  });
};

export const sendError = ({
  res,
  statusCode = 400,
  title,
  message,
  errors,
}: ErrorResponseOptions): Response => {
  const body: Record<string, unknown> = { title, message };
  if (errors && errors.length > 0) {
    body.errors = errors;
  }
  return res.status(statusCode).json(body);
};
