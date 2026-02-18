import { Router } from "express";
import {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} from "../controllers/room.controller";
import { validate } from "../middlewares/validate.middleware";
import {
  CreateRoomSchema,
  UpdateRoomSchema,
} from "../validators/room.validator";

const router = Router();

router.get("/", getAllRooms);
router.get("/:id", getRoomById);
router.post("/", validate(CreateRoomSchema), createRoom);
router.put("/:id", validate(UpdateRoomSchema), updateRoom);
router.delete("/:id", deleteRoom);

export default router;
