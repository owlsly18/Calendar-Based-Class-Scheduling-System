import { Request } from "express";
import { Document, Types } from "mongoose";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export type RecurrenceType = "none" | "daily" | "weekly" | "monthly" | "custom";

export type WeekDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface TimeSlot {
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export interface RecurrenceRule {
  type: RecurrenceType;
  interval?: number;
  weekDays?: WeekDay[];
  monthDays?: number[];
  timeSlots: TimeSlot[];
  startDate: Date;
  endDate?: Date;
  occurrenceCount?: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface IInstructor extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  specialization?: string;
  bio?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRoom extends Document {
  _id: Types.ObjectId;
  name: string;
  capacity: number;
  location?: string;
  facilities?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IClassSchedule extends Document {
  _id: Types.ObjectId;
  title: string;
  description?: string;
  instructor: Types.ObjectId | IInstructor;
  room: Types.ObjectId | IRoom;
  recurrenceRule: RecurrenceRule;
  color?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GeneratedOccurrence {
  scheduleId: string;
  title: string;
  description?: string;
  instructor: { _id: string; name: string; email: string };
  room: { _id: string; name: string; capacity: number; location?: string };
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  startDateTime: Date;
  endDateTime: Date;
  color?: string;
  recurrenceType: RecurrenceType;
}
