import express from "express";
import { getProfile, login, register } from "../controllers/index.js";
import { authenticateToken } from "../middleware/index.js";

const router = express.Router();

router.post("/login", login);

router.post("/register", register);

router.get("/profile", authenticateToken, getProfile);
export default router;
