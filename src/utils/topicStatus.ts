import type { Topic } from "../interfaces/index.js";

export const getTopicStatus = (
  topic: Topic
): "pending" | "active" | "finished" => {
  const now = new Date();
  const startAt = new Date(topic.startAt);
  const endAt = new Date(topic.endAt);

  if (now < startAt) {
    return "pending"; // 尚未開始
  }

  if (now >= startAt && now <= endAt) {
    return "active"; // 進行中
  }

  return "finished"; // 已結束
};
