import { z } from "zod";

export const CreateRoomSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, "Room name is required")
      .max(100, "Name cannot exceed 100 characters"),
    capacity: z.number().int().min(1, "Capacity must be at least 1"),
    location: z.string().trim().optional(),
    facilities: z.array(z.string().trim()).optional().default([]),
    isActive: z.boolean().optional().default(true),
  }),
});

export const UpdateRoomSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(100).optional(),
    capacity: z.number().int().min(1).optional(),
    location: z.string().trim().optional(),
    facilities: z.array(z.string().trim()).optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({ id: z.string().min(1, "ID is required") }),
});

export type CreateRoomInput = z.infer<typeof CreateRoomSchema>["body"];
export type UpdateRoomInput = z.infer<typeof UpdateRoomSchema>["body"];
