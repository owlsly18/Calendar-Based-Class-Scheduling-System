import { z } from "zod";

export const CreateInstructorSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name cannot exceed 100 characters"),
    email: z.string().trim().email("Invalid email address"),
    phone: z.string().trim().optional(),
    specialization: z.string().trim().optional(),
    bio: z
      .string()
      .trim()
      .max(500, "Bio cannot exceed 500 characters")
      .optional(),
    isActive: z.boolean().optional().default(true),
  }),
});

export const UpdateInstructorSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(100).optional(),
    email: z.string().trim().email().optional(),
    phone: z.string().trim().optional(),
    specialization: z.string().trim().optional(),
    bio: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({ id: z.string().min(1, "ID is required") }),
});

export type CreateInstructorInput = z.infer<
  typeof CreateInstructorSchema
>["body"];
export type UpdateInstructorInput = z.infer<
  typeof UpdateInstructorSchema
>["body"];
