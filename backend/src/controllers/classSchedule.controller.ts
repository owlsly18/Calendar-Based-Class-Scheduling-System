import { Request, Response, NextFunction } from "express";
import { classScheduleService } from "../services/classSchedule.service";
import { sendSuccess, sendPaginated } from "../utils/response.util";

export const createClassSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const schedule = await classScheduleService.create(req.body);
    sendSuccess({
      res,
      statusCode: 201,
      title: "Schedule Created",
      message: "Class schedule created successfully",
      data: schedule,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllSchedules = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search as string | undefined;
    const result = await classScheduleService.findAll(page, limit, search);
    sendPaginated({
      res,
      title: "Schedules Fetched",
      message: "Schedule list loaded successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const getScheduleById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const schedule = await classScheduleService.findById(req.params.id);
    sendSuccess({
      res,
      title: "Schedule Fetched",
      message: "Schedule found",
      data: schedule,
    });
  } catch (err) {
    next(err);
  }
};

export const updateClassSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const schedule = await classScheduleService.update(req.params.id, req.body);
    sendSuccess({
      res,
      title: "Schedule Updated",
      message: "Class schedule updated successfully",
      data: schedule,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteClassSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await classScheduleService.delete(req.params.id);
    sendSuccess({
      res,
      title: "Schedule Deleted",
      message: "Class schedule deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

export const getOccurrences = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { startDate, endDate, instructorId, roomId } = req.query as Record<
      string,
      string
    >;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const result = await classScheduleService.getOccurrences({
      startDate,
      endDate,
      instructorId,
      roomId,
      page,
      limit,
    });
    sendPaginated({
      res,
      title: "Occurrences Fetched",
      message: "Class occurrences loaded for calendar",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};
