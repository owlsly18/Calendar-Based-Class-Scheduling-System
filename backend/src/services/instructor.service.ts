import { Types } from "mongoose";
import { Instructor } from "../models/Instructor.model";
import { ClassSchedule } from "../models/ClassSchedule.model";
import {
  CreateInstructorInput,
  UpdateInstructorInput,
} from "../validators/instructor.validator";
import { PaginatedResult, IInstructor } from "../types";
import { createError } from "../middlewares/error.middleware";
import {
  getCached,
  setCached,
  deleteCached,
  deletePatternCached,
} from "../utils/cache.util";
import { CACHE_KEYS, CACHE_TTL } from "../config/redis";

export class InstructorService {
  async create(data: CreateInstructorInput): Promise<IInstructor> {
    const existing = await Instructor.findOne({
      email: data.email.toLowerCase(),
    });
    if (existing) {
      throw createError("Instructor with this email already exists", 409);
    }

    const instructor = await Instructor.create(data);
    await deletePatternCached(`${CACHE_KEYS.INSTRUCTORS}:*`);
    return instructor;
  }

  async findAll(
    page: number,
    limit: number,
    search?: string,
    isActive?: boolean,
  ): Promise<PaginatedResult<IInstructor>> {
    const cacheKey = `${CACHE_KEYS.INSTRUCTORS}:${page}:${limit}:${search || ""}:${isActive ?? ""}`;
    const cached = await getCached<PaginatedResult<IInstructor>>(cacheKey);
    if (cached) return cached;

    const matchStage: Record<string, unknown> = {};
    if (isActive !== undefined) matchStage.isActive = isActive;
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [result] = await Instructor.aggregate([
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
    const response: PaginatedResult<IInstructor> = {
      data: result?.data || [],
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    await setCached(cacheKey, response, CACHE_TTL.INSTRUCTORS);
    return response;
  }

  async findById(id: string): Promise<IInstructor> {
    if (!Types.ObjectId.isValid(id)) {
      throw createError("Invalid instructor ID", 400);
    }

    const cacheKey = CACHE_KEYS.INSTRUCTOR_BY_ID(id);
    const cached = await getCached<IInstructor>(cacheKey);
    if (cached) return cached;

    const instructor = await Instructor.findById(id);
    if (!instructor) {
      throw createError("Instructor not found", 404);
    }

    await setCached(cacheKey, instructor.toJSON(), CACHE_TTL.INSTRUCTORS);
    return instructor;
  }

  async update(id: string, data: UpdateInstructorInput): Promise<IInstructor> {
    if (!Types.ObjectId.isValid(id)) {
      throw createError("Invalid instructor ID", 400);
    }

    if (data.email) {
      const existing = await Instructor.findOne({
        email: data.email.toLowerCase(),
        _id: { $ne: id },
      });
      if (existing) {
        throw createError("Email is already taken by another instructor", 409);
      }
    }

    const instructor = await Instructor.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    );

    if (!instructor) {
      throw createError("Instructor not found", 404);
    }

    await deleteCached(CACHE_KEYS.INSTRUCTOR_BY_ID(id));
    await deletePatternCached(`${CACHE_KEYS.INSTRUCTORS}:*`);
    return instructor;
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw createError("Invalid instructor ID", 400);
    }

    const hasClasses = await ClassSchedule.exists({
      instructor: id,
      isActive: true,
    });
    if (hasClasses) {
      throw createError(
        "Cannot delete instructor with active classes. Deactivate them first.",
        409,
      );
    }

    const instructor = await Instructor.findByIdAndDelete(id);
    if (!instructor) {
      throw createError("Instructor not found", 404);
    }

    await deleteCached(CACHE_KEYS.INSTRUCTOR_BY_ID(id));
    await deletePatternCached(`${CACHE_KEYS.INSTRUCTORS}:*`);
    await deletePatternCached(`${CACHE_KEYS.SCHEDULES}:*`);
  }
}

export const instructorService = new InstructorService();
