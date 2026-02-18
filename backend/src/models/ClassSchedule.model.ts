import mongoose, { Schema } from "mongoose";
import { IClassSchedule } from "../types";

const TimeSlotSchema = new Schema(
  {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  { _id: false },
);

const RecurrenceRuleSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["none", "daily", "weekly", "monthly", "custom"],
      required: true,
      default: "none",
    },
    interval: { type: Number, min: 1, default: 1 },
    weekDays: {
      type: [String],
      enum: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ],
    },
    monthDays: { type: [Number] },
    timeSlots: { type: [TimeSlotSchema], required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    occurrenceCount: { type: Number, min: 1 },
  },
  { _id: false },
);

const ClassScheduleSchema = new Schema<IClassSchedule>(
  {
    title: {
      type: String,
      required: [true, "Class title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "Instructor",
      required: [true, "Instructor is required"],
    },
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room is required"],
    },
    recurrenceRule: {
      type: RecurrenceRuleSchema,
      required: true,
    },
    color: {
      type: String,
      default: "#3b82f6",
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

ClassScheduleSchema.index({ instructor: 1 });
ClassScheduleSchema.index({ room: 1 });
ClassScheduleSchema.index({
  "recurrenceRule.startDate": 1,
  "recurrenceRule.endDate": 1,
});
ClassScheduleSchema.index({ isActive: 1 });
ClassScheduleSchema.index({ title: "text" });

export const ClassSchedule = mongoose.model<IClassSchedule>(
  "ClassSchedule",
  ClassScheduleSchema,
);
