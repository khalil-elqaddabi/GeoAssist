
import express from "express";
import { login } from "../controllers/authController.js";
import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/login", login);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      availability: req.user.availability,
      location: req.user.location,
      locationUpdatedAt: req.user.locationUpdatedAt,
    },
  });
});

export default router;
