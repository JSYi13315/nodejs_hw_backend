import express from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import {
  createTopic,
  deleteTopic,
  getAllTopics,
  getCreatedTopics,
  getTopicDetails,
  getVotedTopics,
  updateTopic,
  voteOnTopic,
} from "../controllers/index.js";

const router = express.Router();

router.get("/topics", getAllTopics);
router.post("/topics", authenticateToken, createTopic);

router.get("/topics/created", authenticateToken, getCreatedTopics);
router.get("/topics/voted", authenticateToken, getVotedTopics);

router.get("/topics/:id", getTopicDetails);
router.post("/topics/:id/vote", authenticateToken, voteOnTopic);
router.put("/topics/:id", authenticateToken, updateTopic);
router.delete("/topics/:id", authenticateToken, deleteTopic);
export default router;
