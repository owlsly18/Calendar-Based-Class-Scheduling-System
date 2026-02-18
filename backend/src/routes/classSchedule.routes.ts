import { Router } from "express";
import {
  createClassSchedule,
  getAllSchedules,
  getScheduleById,
  updateClassSchedule,
  deleteClassSchedule,
  getOccurrences,
} from "../controllers/classSchedule.controller";
import { validate } from "../middlewares/validate.middleware";
import {
  CreateClassScheduleSchema,
  UpdateClassScheduleSchema,
  GetOccurrencesSchema,
} from "../validators/classSchedule.validator";

const router = Router();

// /occurrences must come before /:id to avoid route conflict
router.get("/occurrences", validate(GetOccurrencesSchema), getOccurrences);
router.get("/", getAllSchedules);
router.get("/:id", getScheduleById);
router.post("/", validate(CreateClassScheduleSchema), createClassSchedule);
router.put("/:id", validate(UpdateClassScheduleSchema), updateClassSchedule);
router.delete("/:id", deleteClassSchedule);

export default router;
