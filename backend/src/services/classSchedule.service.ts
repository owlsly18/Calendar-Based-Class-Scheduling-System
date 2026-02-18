import { Types } from "mongoose";
import { ClassSchedule } from "../models/ClassSchedule.model";
import { Instructor } from "../models/Instructor.model";
import { Room } from "../models/Room.model";
import {
  CreateClassScheduleInput,
  UpdateClassScheduleInput,
} from "../validators/classSchedule.validator";
import { IClassSchedule, GeneratedOccurrence, PaginatedResult } from "../types";
import { createError } from "../middlewares/error.middleware";
import {
  generateOccurrences,
  checkTimeConflict,
} from "../utils/recurrence.util";
import { getCached, setCached, deletePatternCached } from "../utils/cache.util";
import { CACHE_KEYS, CACHE_TTL } from "../config/redis";

export class ClassScheduleService {
  private async validateInstructorAndRoom(
    instructorId: string,
    roomId: string,
  ) {
    const [instructor, room] = await Promise.all([
      Instructor.findById(instructorId),
      Room.findById(roomId),
    ]);

    if (!instructor) throw createError("Instructor not found", 404);
    if (!instructor.isActive)
      throw createError("Instructor is not active", 400);
    if (!room) throw createError("Room not found", 404);
    if (!room.isActive) throw createError("Room is not active", 400);

    return { instructor, room };
  }

  private async checkConflicts(
    instructorId: string,
    roomId: string,
    newOccurrences: GeneratedOccurrence[],
    excludeScheduleId?: string,
  ): Promise<void> {
    const query: Record<string, unknown> = {
      isActive: true,
      $or: [{ instructor: instructorId }, { room: roomId }],
    };
    if (excludeScheduleId) {
      query._id = { $ne: excludeScheduleId };
    }

    const existingSchedules = await ClassSchedule.find(query)
      .populate("instructor room")
      .lean();

    for (const existing of existingSchedules) {
      const existingInstructor = existing.instructor as {
        _id: Types.ObjectId;
        name: string;
        email: string;
      };
      const existingRoom = existing.room as {
        _id: Types.ObjectId;
        name: string;
        capacity: number;
      };

      const existingOccurrences = generateOccurrences(
        existing.recurrenceRule,
        existing._id.toString(),
        existing.title,
        existing.description,
        {
          _id: existingInstructor._id.toString(),
          name: existingInstructor.name,
          email: existingInstructor.email,
        },
        {
          _id: existingRoom._id.toString(),
          name: existingRoom.name,
          capacity: existingRoom.capacity,
        },
        existing.color,
      );

      for (const newOcc of newOccurrences) {
        for (const existOcc of existingOccurrences) {
          if (newOcc.date !== existOcc.date) continue;

          const sameInstructor =
            existingInstructor._id.toString() === instructorId;
          const sameRoom = existingRoom._id.toString() === roomId;

          if (!sameInstructor && !sameRoom) continue;

          const hasConflict = checkTimeConflict(
            existOcc.startDateTime,
            existOcc.endDateTime,
            newOcc.startDateTime,
            newOcc.endDateTime,
          );

          if (hasConflict) {
            const conflictWith = sameInstructor
              ? `Instructor "${existingInstructor.name}" has another class`
              : `Room "${existingRoom.name}" is occupied`;
            throw createError(
              `Schedule conflict on ${newOcc.date} from ${newOcc.startTime}-${newOcc.endTime}. ${conflictWith}.`,
              409,
            );
          }
        }
      }
    }
  }

  async create(data: CreateClassScheduleInput): Promise<IClassSchedule> {
    if (!Types.ObjectId.isValid(data.instructor))
      throw createError("Invalid instructor ID", 400);
    if (!Types.ObjectId.isValid(data.room))
      throw createError("Invalid room ID", 400);

    const { instructor, room } = await this.validateInstructorAndRoom(
      data.instructor,
      data.room,
    );

    const tempOccurrences = generateOccurrences(
      data.recurrenceRule,
      "temp",
      data.title,
      data.description,
      {
        _id: instructor._id.toString(),
        name: instructor.name,
        email: instructor.email,
      },
      {
        _id: room._id.toString(),
        name: room.name,
        capacity: room.capacity,
      },
      data.color,
    );

    if (tempOccurrences.length === 0) {
      throw createError(
        "No valid occurrences could be generated for the given schedule rule.",
        400,
      );
    }

    await this.checkConflicts(data.instructor, data.room, tempOccurrences);

    const schedule = await ClassSchedule.create(data);
    await deletePatternCached(`${CACHE_KEYS.SCHEDULES}:*`);
    await deletePatternCached("occurrences:*");

    return schedule.populate(["instructor", "room"]);
  }

  async findAll(
    page: number,
    limit: number,
    search?: string,
  ): Promise<PaginatedResult<IClassSchedule>> {
    const cacheKey = `${CACHE_KEYS.SCHEDULES}:${page}:${limit}:${search || ""}`;
    const cached = await getCached<PaginatedResult<IClassSchedule>>(cacheKey);
    if (cached) return cached;

    const matchStage: Record<string, unknown> = { isActive: true };
    if (search) {
      matchStage.title = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const [result] = await ClassSchedule.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: "instructors",
          localField: "instructor",
          foreignField: "_id",
          as: "instructor",
        },
      },
      { $unwind: "$instructor" },
      {
        $lookup: {
          from: "rooms",
          localField: "room",
          foreignField: "_id",
          as: "room",
        },
      },
      { $unwind: "$room" },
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
    const response: PaginatedResult<IClassSchedule> = {
      data: result?.data || [],
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };

    await setCached(cacheKey, response, CACHE_TTL.SCHEDULES);
    return response;
  }

  async findById(id: string): Promise<IClassSchedule> {
    if (!Types.ObjectId.isValid(id))
      throw createError("Invalid schedule ID", 400);

    const cacheKey = CACHE_KEYS.SCHEDULE_BY_ID(id);
    const cached = await getCached<IClassSchedule>(cacheKey);
    if (cached) return cached;

    const schedule =
      await ClassSchedule.findById(id).populate("instructor room");
    if (!schedule) throw createError("Schedule not found", 404);

    await setCached(cacheKey, schedule.toJSON(), CACHE_TTL.SCHEDULES);
    return schedule;
  }

  async update(
    id: string,
    data: UpdateClassScheduleInput,
  ): Promise<IClassSchedule> {
    if (!Types.ObjectId.isValid(id))
      throw createError("Invalid schedule ID", 400);

    const existing = await ClassSchedule.findById(id);
    if (!existing) throw createError("Schedule not found", 404);

    const instructorId = data.instructor || existing.instructor.toString();
    const roomId = data.room || existing.room.toString();

    const { instructor, room } = await this.validateInstructorAndRoom(
      instructorId,
      roomId,
    );

    const updatedRule = data.recurrenceRule || existing.recurrenceRule;
    const tempOccurrences = generateOccurrences(
      updatedRule,
      id,
      data.title || existing.title,
      data.description || existing.description,
      {
        _id: instructor._id.toString(),
        name: instructor.name,
        email: instructor.email,
      },
      {
        _id: room._id.toString(),
        name: room.name,
        capacity: room.capacity,
      },
      data.color || existing.color,
    );

    if (tempOccurrences.length === 0) {
      throw createError(
        "No valid occurrences generated for the updated schedule.",
        400,
      );
    }

    await this.checkConflicts(instructorId, roomId, tempOccurrences, id);

    const schedule = await ClassSchedule.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).populate("instructor room");

    if (!schedule) throw createError("Schedule not found", 404);

    await deletePatternCached(`${CACHE_KEYS.SCHEDULES}:*`);
    await deletePatternCached("occurrences:*");
    return schedule;
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id))
      throw createError("Invalid schedule ID", 400);

    const schedule = await ClassSchedule.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );
    if (!schedule) throw createError("Schedule not found", 404);

    await deletePatternCached(`${CACHE_KEYS.SCHEDULES}:*`);
    await deletePatternCached("occurrences:*");
  }

  async getOccurrences(params: {
    startDate?: string;
    endDate?: string;
    instructorId?: string;
    roomId?: string;
    page: number;
    limit: number;
  }): Promise<PaginatedResult<GeneratedOccurrence>> {
    const cacheKey = CACHE_KEYS.OCCURRENCES(JSON.stringify(params));
    const cached =
      await getCached<PaginatedResult<GeneratedOccurrence>>(cacheKey);
    if (cached) return cached;

    const matchStage: Record<string, unknown> = { isActive: true };
    if (params.instructorId)
      matchStage.instructor = new Types.ObjectId(params.instructorId);
    if (params.roomId) matchStage.room = new Types.ObjectId(params.roomId);

    const schedules = await ClassSchedule.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: "instructors",
          localField: "instructor",
          foreignField: "_id",
          as: "instructor",
        },
      },
      { $unwind: "$instructor" },
      {
        $lookup: {
          from: "rooms",
          localField: "room",
          foreignField: "_id",
          as: "room",
        },
      },
      { $unwind: "$room" },
    ]);

    const rangeStart = params.startDate
      ? new Date(params.startDate)
      : undefined;
    const rangeEnd = params.endDate ? new Date(params.endDate) : undefined;

    const allOccurrences: GeneratedOccurrence[] = [];

    for (const schedule of schedules) {
      const occ = generateOccurrences(
        schedule.recurrenceRule,
        schedule._id.toString(),
        schedule.title,
        schedule.description,
        {
          _id: schedule.instructor._id.toString(),
          name: schedule.instructor.name,
          email: schedule.instructor.email,
        },
        {
          _id: schedule.room._id.toString(),
          name: schedule.room.name,
          capacity: schedule.room.capacity,
          location: schedule.room.location,
        },
        schedule.color,
        rangeStart,
        rangeEnd,
      );
      allOccurrences.push(...occ);
    }

    allOccurrences.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.startTime.localeCompare(b.startTime);
    });

    const total = allOccurrences.length;
    const skip = (params.page - 1) * params.limit;
    const paginatedData = allOccurrences.slice(skip, skip + params.limit);

    const response: PaginatedResult<GeneratedOccurrence> = {
      data: paginatedData,
      pagination: {
        total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(total / params.limit),
      },
    };

    await setCached(cacheKey, response, CACHE_TTL.SCHEDULES);
    return response;
  }
}

export const classScheduleService = new ClassScheduleService();
