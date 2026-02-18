import { Request, Response, NextFunction } from "express";
import { instructorService } from "../services/instructor.service";
import { sendSuccess, sendPaginated } from "../utils/response.util";

export const createInstructor = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const instructor = await instructorService.create(req.body);
    sendSuccess({
      res,
      statusCode: 201,
      title: "Instructor Created",
      message: "Instructor created successfully",
      data: instructor,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllInstructors = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search as string | undefined;
    const isActive =
      req.query.isActive !== undefined
        ? req.query.isActive === "true"
        : undefined;
    const result = await instructorService.findAll(
      page,
      limit,
      search,
      isActive,
    );
    sendPaginated({
      res,
      title: "Instructors Fetched",
      message: "Instructor list loaded successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const getInstructorById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const instructor = await instructorService.findById(req.params.id);
    sendSuccess({
      res,
      title: "Instructor Fetched",
      message: "Instructor found",
      data: instructor,
    });
  } catch (err) {
    next(err);
  }
};

export const updateInstructor = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const instructor = await instructorService.update(req.params.id, req.body);
    sendSuccess({
      res,
      title: "Instructor Updated",
      message: "Instructor updated successfully",
      data: instructor,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteInstructor = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await instructorService.delete(req.params.id);
    sendSuccess({
      res,
      title: "Instructor Deleted",
      message: "Instructor deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
