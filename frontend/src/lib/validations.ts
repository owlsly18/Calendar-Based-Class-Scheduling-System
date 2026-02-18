import { z } from "zod";

const TimeSlotSchema = z.object({
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
});

export const RecurrenceRuleSchema = z
  .object({
    type: z.enum(["none", "daily", "weekly", "monthly", "custom"]),
    interval: z.number().min(1).optional(),
    weekDays: z.array(z.string()).optional(),
    monthDays: z.array(z.number().min(1).max(31)).optional(),
    timeSlots: z
      .array(TimeSlotSchema)
      .min(1, "At least one time slot is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional(),
    occurrenceCount: z.number().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.type === "weekly" || data.type === "custom") &&
      (!data.weekDays || data.weekDays.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least one weekday",
        path: ["weekDays"],
      });
    }
    if (
      data.type === "monthly" &&
      (!data.monthDays || data.monthDays.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least one day of month",
        path: ["monthDays"],
      });
    }
    if (data.endDate && data.startDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date must be after start date",
        path: ["endDate"],
      });
    }
  });

export const CreateClassScheduleSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().optional(),
  instructor: z.string().optional(),
  room: z.string().optional(),
  color: z.string().optional(),
  isActive: z.boolean().default(true),
  recurrenceRule: RecurrenceRuleSchema,
});

export const CreateInstructorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  specialization: z.string().optional(),
  bio: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const CreateRoomSchema = z.object({
  name: z.string().min(1, "Room name is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  location: z.string().optional(),
  facilities: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
});

export type CreateClassScheduleInput = z.infer<
  typeof CreateClassScheduleSchema
>;
export type CreateInstructorInput = z.infer<typeof CreateInstructorSchema>;
export type CreateRoomInput = z.infer<typeof CreateRoomSchema>;
