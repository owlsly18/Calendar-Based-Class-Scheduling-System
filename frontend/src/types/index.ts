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
  startTime: string;
  endTime: string;
}

export interface RecurrenceRule {
  type: RecurrenceType;
  interval?: number;
  weekDays?: WeekDay[];
  monthDays?: number[];
  timeSlots: TimeSlot[];
  startDate: string;
  endDate?: string;
  occurrenceCount?: number;
}

export interface Instructor {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  specialization?: string;
  bio?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  _id: string;
  name: string;
  capacity: number;
  location?: string;
  facilities?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClassSchedule {
  _id: string;
  title: string;
  description?: string;
  instructor?: Instructor | string;
  room?: Room | string;
  recurrenceRule: RecurrenceRule;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Occurrence {
  scheduleId: string;
  title: string;
  description?: string;
  instructor?: { _id: string; name: string; email: string };
  room?: { _id: string; name: string; capacity: number; location?: string };
  date: string;
  startTime: string;
  endTime: string;
  startDateTime: string;
  endDateTime: string;
  color?: string;
  recurrenceType: RecurrenceType;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  title: string;
  message: string;
  data: T;
}

export interface PaginatedApiResponse<T> {
  title: string;
  message: string;
  data: T[];
  pagination: Pagination;
}

export interface ApiError {
  title: string;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}

export interface CreateInstructorInput {
  name: string;
  email: string;
  phone?: string;
  specialization?: string;
  bio?: string;
  isActive: boolean;
}

export interface CreateRoomInput {
  name: string;
  capacity: number;
  location?: string;
  facilities?: string[];
  isActive: boolean;
}

export interface CreateClassScheduleInput {
  title: string;
  description?: string;
  instructor?: string;
  room?: string;
  color?: string;
  isActive: boolean;
  recurrenceRule: {
    type: RecurrenceType;
    interval?: number;
    weekDays?: WeekDay[];
    monthDays?: number[];
    timeSlots: TimeSlot[];
    startDate: string;
    endDate?: string;
    occurrenceCount?: number;
  };
}

export interface OccurrenceQueryParams {
  startDate: string;
  endDate: string;
  instructorId?: string;
  roomId?: string;
}
