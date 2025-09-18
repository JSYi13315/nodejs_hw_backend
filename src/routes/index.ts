import express from "express";
import userRouter from "./user.routes.js";
import topicRouter from "./topic.routes.js";

const router = express.Router();

router.use(userRouter);
router.use(topicRouter);

export default router;
