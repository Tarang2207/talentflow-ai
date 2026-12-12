import express from "express";
import {
  generateInterview,
  submitInterviewAnswer,
  getMyInterviewSessions,
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my-sessions", protect, getMyInterviewSessions);
router.post("/generate", protect, generateInterview);
router.post("/submit", protect, submitInterviewAnswer);

export default router;
