import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import authorizeRole from "../middlewares/authorizeRole.js";

import {
  getMySitesController,
  createSiteController,
  updateSiteController,
  deleteSiteController,
} from "../controllers/siteController.js";

const router = express.Router();

router.use(authMiddleware, authorizeRole("client"));

router.get("/", getMySitesController);

router.post("/", createSiteController);

router.patch("/:id", updateSiteController);

router.delete("/:id", deleteSiteController);

export default router;
