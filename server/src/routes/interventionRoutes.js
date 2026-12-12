
import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeRole from "../middlewares/authorizeRole.js";

import {
  createInterventionController,
  getMyInterventionsController,
  getInterventionByIdController,
  updateInterventionController,
  deleteInterventionController,
  addClientInterventionNoteController,
} from "../controllers/interventionController.js";

const router = express.Router();

router.use(authMiddleware, authorizeRole("client"));

router.route("/")
  .get(getMyInterventionsController)
  .post(createInterventionController);

router.route("/:id")
  .get(getInterventionByIdController)
  .patch(updateInterventionController)
  .delete(deleteInterventionController);

router.post("/:id/notes", addClientInterventionNoteController);

export default router;
