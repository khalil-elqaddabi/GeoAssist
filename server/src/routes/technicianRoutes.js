
import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeRole from "../middlewares/authorizeRole.js";

import {
  updateAvailabilityController,
  updateLocationController,
  getNearbyInterventionsController,
  getTechnicianMapInterventionsController,
  takeInterventionController,
  getActiveInterventionController,
  startInterventionController,
  completeInterventionController,
  addTechnicianNoteController,
  getLatestTechnicianInterventionController,
} from "../controllers/technicianController.js";

const router = express.Router();

// All routes require technician authentication
router.use(authMiddleware, authorizeRole("technicien"));

router.patch("/availability", updateAvailabilityController);

router.patch("/location", updateLocationController);

router.get(
  "/interventions/nearby",
  getNearbyInterventionsController,
);

router.get("/interventions/map", getTechnicianMapInterventionsController);

router.get("/interventions/active", getActiveInterventionController);
router.get("/interventions/latest", getLatestTechnicianInterventionController);

router.patch(
  "/interventions/:id/take",
  takeInterventionController,
);

router.patch("/interventions/:id/start", startInterventionController);
router.patch("/interventions/:id/complete", completeInterventionController);
router.post("/interventions/:id/notes", addTechnicianNoteController);

export default router;
