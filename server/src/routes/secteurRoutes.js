
import express from "express";
import { getSecteurs } from "../controllers/secteurController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getSecteurs);

export default router;
