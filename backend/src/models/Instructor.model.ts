import mongoose, { Schema } from "mongoose";
import { IInstructor } from "../types";

const InstructorSchema = new Schema<IInstructor>(
  {
    name: {
      type: String,
      required: [true, "Instructor name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    phone: {
      type: String,
      trim: true,
    },
    specialization: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      maxlength: [500, "Bio cannot exceed 500 characters"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

InstructorSchema.index({ email: 1 });
InstructorSchema.index({ isActive: 1 });
InstructorSchema.index({ name: "text", specialization: "text" });

export const Instructor = mongoose.model<IInstructor>(
  "Instructor",
  InstructorSchema,
);
