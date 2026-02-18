import { Request, Response, NextFunction } from "express";
import { roomService } from "../services/room.service";
import { sendSuccess, sendPaginated } from "../utils/response.util";

export const createRoom = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const room = await roomService.create(req.body);
    sendSuccess({
      res,
      statusCode: 201,
      title: "Room Created",
      message: "Room created successfully",
      data: room,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllRooms = async (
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
    const result = await roomService.findAll(page, limit, search, isActive);
    sendPaginated({
      res,
      title: "Rooms Fetched",
      message: "Room list loaded successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const getRoomById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const room = await roomService.findById(req.params.id);
    sendSuccess({
      res,
      title: "Room Fetched",
      message: "Room found",
      data: room,
    });
  } catch (err) {
    next(err);
  }
};

export const updateRoom = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const room = await roomService.update(req.params.id, req.body);
    sendSuccess({
      res,
      title: "Room Updated",
      message: "Room updated successfully",
      data: room,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteRoom = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await roomService.delete(req.params.id);
    sendSuccess({
      res,
      title: "Room Deleted",
      message: "Room deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};
