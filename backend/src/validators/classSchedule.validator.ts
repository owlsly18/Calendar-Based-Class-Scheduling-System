import { z } from "zod";

const TimeSlotSchema = z
  .object({
    startTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:mm format"),
    endTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:mm format"),
  })
  .refine((slot) => slot.startTime < slot.endTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

const RecurrenceRuleSchema = z
  .object({
    type: z.enum(["none", "daily", "weekly", "monthly", "custom"]),
    interval: z.number().int().min(1).optional().default(1),
    weekDays: z
      .array(
        z.enum([
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ]),
      )
      .optional(),
    monthDays: z.array(z.number().int().min(1).max(31)).optional(),
    timeSlots: z
      .array(TimeSlotSchema)
      .min(1, "At least one time slot is required"),
    startDate: z
      .string()
      .or(z.date())
      .transform((val) => new Date(val)),
    endDate: z
      .string()
      .or(z.date())
      .transform((val) => new Date(val))
      .optional(),
    occurrenceCount: z.number().int().min(1).optional(),
  })
  .superRefine((rule, ctx) => {
    if (rule.type === "weekly" || rule.type === "custom") {
      if (!rule.weekDays || rule.weekDays.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "weekDays are required for weekly/custom recurrence",
          path: ["weekDays"],
        });
      }
    }
    if (rule.type === "monthly") {
      if (!rule.monthDays || rule.monthDays.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "monthDays are required for monthly recurrence",
          path: ["monthDays"],
        });
      }
    }
    if (rule.endDate && rule.endDate <= rule.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date must be after start date",
        path: ["endDate"],
      });
    }
  });

export const CreateClassScheduleSchema = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title cannot exceed 200 characters"),
    description: z.string().trim().max(1000).optional(),
    instructor: z.string().min(1, "Instructor is required"),
    room: z.string().min(1, "Room is required"),
    recurrenceRule: RecurrenceRuleSchema,
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex color")
      .optional()
      .default("#3b82f6"),
  }),
});

export const UpdateClassScheduleSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(1000).optional(),
    instructor: z.string().optional(),
    room: z.string().optional(),
    recurrenceRule: RecurrenceRuleSchema.optional(),
    color: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({ id: z.string().min(1, "ID is required") }),
});

export const GetOccurrencesSchema = z.object({
  query: z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    instructorId: z.string().optional(),
    roomId: z.string().optional(),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
  }),
});

export type CreateClassScheduleInput = z.infer<
  typeof CreateClassScheduleSchema
>["body"];
export type UpdateClassScheduleInput = z.infer<
  typeof UpdateClassScheduleSchema
>["body"];
