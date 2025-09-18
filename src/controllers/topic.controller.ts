import type { Request, Response } from "express";
import type {
  AuthenticatedRequest,
  GetTopicsOptions,
} from "../interfaces/index.js";
import {
  createTopicSchema,
  getTopicsQuerySchema,
  updateTopicSchema,
  voteSchema,
} from "../schemas/index.js";
import { topicServices } from "../services/index.js";

export const createTopic = async (req: AuthenticatedRequest, res: Response) => {
  const validation = createTopicSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      error: "資料驗證失敗",
      details: validation.error.issues,
    });
  }
  try {
    const userId = req.user!.id;
    const validationData = validation.data;

    const newTopic = await topicServices.createTopic(
      {
        title: validationData.title,
        description: validationData.description,
        options: validationData.options,
        startAt: validationData.startAt,
        endAt: validationData.endAt,
      },
      userId
    );

    res.status(201).json({ message: "投票主題建立成功", topic: newTopic });
  } catch (error) {
    console.error("建立投票時發生錯誤:", error);
    res.status(500).json({ error: "內部伺服器錯誤" });
  }
};

export const getAllTopics = async (req: Request, res: Response) => {
  const validation = getTopicsQuerySchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      error: "查詢參數無效",
      details: validation.error.issues,
    });
  }

  try {
    const { status = "active", page, limit } = validation.data || {};

    const whereConditions: any = {};
    let orderByConditions: any = {};
    const now = new Date();

    if (status === "pending") {
      whereConditions.startAt = { gt: now };
      orderByConditions = { startAt: "asc" };
    } else if (status === "active") {
      whereConditions.startAt = { lte: now };
      whereConditions.endAt = { gte: now };
      orderByConditions = { endAt: "asc" };
    } else if (status === "finished") {
      whereConditions.endAt = { lt: now };
      orderByConditions = { endAt: "desc" };
    }

    const options = {
      page,
      limit,
      where: whereConditions,
      orderBy: orderByConditions,
    };

    const topics = await topicServices.getTopics(options);
    res.status(200).json(topics);
  } catch (error) {
    console.error("取得所有主題時發生錯誤:", error);
    res.status(500).json({ error: "無法取得所有主題列表。" });
  }
};

export const getCreatedTopics = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const validation = getTopicsQuerySchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      error: "查詢參數無效",
      details: validation.error.issues,
    });
  }
  try {
    const userId = req.user!.id;

    const options: GetTopicsOptions = {
      ...validation.data,
      where: { creatorId: userId },
      orderBy: { createdAt: "desc" },
    };

    const topics = await topicServices.getTopics(options);
    res.status(200).json(topics);
  } catch (error) {
    console.error("取得我的主題時發生錯誤:", error);
    res.status(500).json({ error: "無法取得我的主題列表。" });
  }
};

export const getVotedTopics = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const validation = getTopicsQuerySchema.safeParse(req.query);
  if (!validation.success) {
    return res.status(400).json({
      error: "查詢參數無效",
      detail: validation.error.issues,
    });
  }
  try {
    const userId = req.user!.id;

    const options: GetTopicsOptions = validation.data || {};

    const topics = await topicServices.getVotedTopics(userId, options);

    res.status(200).json(topics);
  } catch (error) {
    console.error("取得我投過票的主題時發生錯誤:", error);
    res.status(500).json({ error: "無法取得我投過票的主題列表。" });
  }
};

export const getTopicDetails = async (req: Request, res: Response) => {
  const topicId = parseInt(req.params.id);

  if (isNaN(topicId)) {
    return res.status(400).json({ error: "主題ID無效。" });
  }
  try {
    const topic = await topicServices.getTopicById(topicId);
    if (!topic) {
      return res.status(404).json({ error: "找不到該主題。" });
    }

    res.status(200).json(topic);
  } catch (error) {
    console.error("取得主題詳情時發生錯誤:", error);
    res.status(500).json({ error: "無法取得主題詳情。" });
  }
};

export const voteOnTopic = async (req: AuthenticatedRequest, res: Response) => {
  const validation = voteSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      error: "資料驗證失敗",
      details: validation.error.issues,
    });
  }

  const topicId = parseInt(req.params.id);
  if (isNaN(topicId)) {
    return res.status(400).json({ error: "主題ID無效。" });
  }
  try {
    const userId = req.user!.id;
    const { optionId } = validation.data;

    const vote = await topicServices.recordVote(userId, topicId, optionId);
    const updatedTopic = await topicServices.getTopicById(topicId);
    if (!updatedTopic) {
      return res.status(404).json({ error: "找不到更新後的主題。" });
    }
    res.status(200).json(updatedTopic);
    //res.status(201).json(vote);
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message.includes("主題不存在") ||
        error.message.includes("選項不存在")
      ) {
        return res.status(404).json({ error: error.message });
      }
      if (
        error.message.includes("已結束") ||
        error.message.includes("尚未開始")
      ) {
        return res.status(403).json({ error: error.message });
      }
      if (error.message.includes("已投票")) {
        return res.status(409).json({ error: error.message });
      }
    }

    console.error("投票時發生錯誤:", error);
    res.status(500).json({ error: "無法記錄投票。" });
  }
};

export const deleteTopic = async (req: AuthenticatedRequest, res: Response) => {
  const topicId = parseInt(req.params.id);
  if (isNaN(topicId)) {
    return res.status(400).json({ error: "主題ID無效。" });
  }
  try {
    const userId = req.user!.id;

    await topicServices.deleteTopic(topicId, userId);

    res.status(204).end();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("找不到該主題")) {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes("沒有權限")) {
        return res.status(403).json({ error: error.message });
      }
    }
    console.error("刪除主題時發生錯誤:", error);
    res.status(500).json({ error: "無法刪除主題。" });
  }
};

export const updateTopic = async (req: AuthenticatedRequest, res: Response) => {
  const validation = updateTopicSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      error: "資料驗證失敗",
      details: validation.error.issues,
    });
  }

  const topicId = parseInt(req.params.id);
  if (isNaN(topicId)) {
    return res.status(400).json({ error: "主題ID無效。" });
  }

  try {
    const userId = req.user!.id;
    const updateData = validation.data;

    const updatedTopic = await topicServices.updateTopic(
      topicId,
      userId,
      updateData
    );
    res.status(200).json(updatedTopic);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("找不到該主題")) {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes("沒有權限")) {
        return res.status(403).json({ error: error.message });
      }
      if (error.message.includes("已非預告中")) {
        return res.status(409).json({ error: error.message });
      }
    }
    console.error("更新主題時發生錯誤:", error);
    res.status(500).json({ error: "無法更新主題。" });
  }
};
