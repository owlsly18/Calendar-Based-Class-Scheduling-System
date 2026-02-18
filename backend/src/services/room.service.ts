import { Types } from "mongoose";
import { Room } from "../models/Room.model";
import { ClassSchedule } from "../models/ClassSchedule.model";
import { CreateRoomInput, UpdateRoomInput } from "../validators/room.validator";
import { PaginatedResult, IRoom } from "../types";
import { createError } from "../middlewares/error.middleware";
import {
  getCached,
  setCached,
  deleteCached,
  deletePatternCached,
} from "../utils/cache.util";
import { CACHE_KEYS, CACHE_TTL } from "../config/redis";

export class RoomService {
  async create(data: CreateRoomInput): Promise<IRoom> {
    const existing = await Room.findOne({ name: data.name });
    if (existing) {
      throw createError("Room with this name already exists", 409);
    }

    const room = await Room.create(data);
    await deletePatternCached(`${CACHE_KEYS.ROOMS}:*`);
    return room;
  }

  async findAll(
    page: number,
    limit: number,
    search?: string,
    isActive?: boolean,
  ): Promise<PaginatedResult<IRoom>> {
    const cacheKey = `${CACHE_KEYS.ROOMS}:${page}:${limit}:${search || ""}:${isActive ?? ""}`;
    const cached = await getCached<PaginatedResult<IRoom>>(cacheKey);
    if (cached) return cached;

    const matchStage: Record<string, unknown> = {};
    if (isActive !== undefined) matchStage.isActive = isActive;
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [result] = await Room.aggregate([
      { $match: matchStage },
      {
        $facet: {
          data: [
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: limit },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);

    const total = result?.total[0]?.count || 0;
    const response: PaginatedResult<IRoom> = {
      data: result?.data || [],
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };

    await setCached(cacheKey, response, CACHE_TTL.ROOMS);
    return response;
  }

  async findById(id: string): Promise<IRoom> {
    if (!Types.ObjectId.isValid(id)) throw createError("Invalid room ID", 400);

    const cacheKey = CACHE_KEYS.ROOM_BY_ID(id);
    const cached = await getCached<IRoom>(cacheKey);
    if (cached) return cached;

    const room = await Room.findById(id);
    if (!room) throw createError("Room not found", 404);

    await setCached(cacheKey, room.toJSON(), CACHE_TTL.ROOMS);
    return room;
  }

  async update(id: string, data: UpdateRoomInput): Promise<IRoom> {
    if (!Types.ObjectId.isValid(id)) throw createError("Invalid room ID", 400);

    if (data.name) {
      const existing = await Room.findOne({
        name: data.name,
        _id: { $ne: id },
      });
      if (existing) throw createError("Room name already taken", 409);
    }

    const room = await Room.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    );
    if (!room) throw createError("Room not found", 404);

    await deleteCached(CACHE_KEYS.ROOM_BY_ID(id));
    await deletePatternCached(`${CACHE_KEYS.ROOMS}:*`);
    return room;
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) throw createError("Invalid room ID", 400);

    const hasClasses = await ClassSchedule.exists({ room: id, isActive: true });
    if (hasClasses)
      throw createError("Cannot delete room with active classes", 409);

    const room = await Room.findByIdAndDelete(id);
    if (!room) throw createError("Room not found", 404);

    await deleteCached(CACHE_KEYS.ROOM_BY_ID(id));
    await deletePatternCached(`${CACHE_KEYS.ROOMS}:*`);
    await deletePatternCached(`${CACHE_KEYS.SCHEDULES}:*`);
  }
}

export const roomService = new RoomService();
