import { Router } from "express";
import {
  createInstructor,
  getAllInstructors,
  getInstructorById,
  updateInstructor,
  deleteInstructor,
} from "../controllers/instructor.controller";
import { validate } from "../middlewares/validate.middleware";
import {
  CreateInstructorSchema,
  UpdateInstructorSchema,
} from "../validators/instructor.validator";

const router = Router();

router.get("/", getAllInstructors);
router.get("/:id", getInstructorById);
router.post("/", validate(CreateInstructorSchema), createInstructor);
router.put("/:id", validate(UpdateInstructorSchema), updateInstructor);
router.delete("/:id", deleteInstructor);

export default router;
