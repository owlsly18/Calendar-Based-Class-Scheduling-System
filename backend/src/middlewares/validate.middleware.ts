import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { sendError } from "../utils/response.util";

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      req.body = parsed.body ?? req.body;
      req.query = parsed.query ?? req.query;
      req.params = parsed.params ?? req.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path
            .filter((p) => p !== "body" && p !== "query" && p !== "params")
            .join("."),
          message: err.message,
        }));

        sendError({
          res,
          statusCode: 422,
          title: "Validation Error",
          message: "Invalid input data. Please check the errors below.",
          errors,
        });
        return;
      }

      sendError({
        res,
        statusCode: 400,
        title: "Bad Request",
        message: "Invalid request format",
      });
    }
  };
};
