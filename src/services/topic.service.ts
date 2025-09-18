import type {
  CreateTopicInput,
  GetTopicsOptions,
  Topic,
  TopicWithStatus,
  UpdateTopicInput,
  Vote,
  PaginatedResult,
  TopicWithRelations,
} from "../interfaces/index.js";
import type { Option } from "../generated/prisma/index.js";
import { getTopicStatus } from "../utils/index.js";
import { prisma } from "../utils/index.js";

export const createTopic = async (
  data: CreateTopicInput,
  userId: number
): Promise<TopicWithRelations> => {
  const { title, description, options, startAt, endAt } = data;

  const newTopic = await prisma.topic.create({
    data: {
      title,
      description,
      creatorId: userId,
      startAt,
      endAt,
      options: {
        create: options.map((option) => ({
          optionText: option.optionText,
        })),
      },
    },
    include: {
      options: true,
    },
  });
  return newTopic;
};

export const getTopics = async (
  options: GetTopicsOptions
): Promise<PaginatedResult<TopicWithStatus>> => {
  const { page = 1, limit = 10, where, orderBy } = options;

  const [topics, meta] = await prisma.topic
    .paginate({
      where,
      orderBy,
      include: { options: true },
    })
    .withPages({
      limit: limit,
      page: page,
    });
  const topicsWithStatus = topics.map(
    (topic): TopicWithStatus => ({
      ...topic,
      status: getTopicStatus(topic),
    })
  );
  return {
    data: topicsWithStatus,
    metadata: {
      currentPage: meta.currentPage,
      isFirstPage: meta.isFirstPage,
      isLastPage: meta.isLastPage,
      pageCount: meta.pageCount,
      totalCount: meta.totalCount,
    },
  };
};

export const getVotedTopics = async (
  userId: number,
  options: GetTopicsOptions = {}
): Promise<PaginatedResult<TopicWithStatus>> => {
  const { page = 1, limit = 10 } = options;

  const [votedTopics, meta] = await prisma.vote
    .paginate({
      where: { userId: userId },
      select: { topicId: true },
      orderBy: { createdAt: "desc" },
    })
    .withPages({ page, limit });

  const topicIds = votedTopics.map((vote) => vote.topicId);

  if (topicIds.length === 0) {
    return {
      data: [],
      metadata: {
        currentPage: meta.currentPage,
        isFirstPage: meta.isFirstPage,
        isLastPage: meta.isLastPage,
        pageCount: meta.pageCount,
        totalCount: meta.totalCount,
      },
    };
  }

  const topics = await prisma.topic.findMany({
    where: {
      id: {
        in: topicIds,
      },
    },
    include: {
      options: true,
    },
  });

  const sortedTopics = topicIds
    .map((id) => topics.find((topic) => topic.id === id))
    .filter(Boolean) as Topic[];

  const topicsWithStatus = sortedTopics.map((topic) => ({
    ...topic,
    status: getTopicStatus(topic),
  }));
  return {
    data: topicsWithStatus,
    metadata: {
      currentPage: meta.currentPage,
      isFirstPage: meta.isFirstPage,
      isLastPage: meta.isLastPage,
      pageCount: meta.pageCount,
      totalCount: meta.totalCount,
    },
  };
};

export const getTopicById = async (
  topicId: number
): Promise<TopicWithStatus | null> => {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      options: {
        include: {
          votes: true,
        },
      },
    },
  });

  if (!topic) {
    return null;
  }

  const optionsWithCount = topic.options.map((option) => ({
    ...option,
    voteCount: option.votes.length,
  }));

  return {
    ...topic,
    status: getTopicStatus(topic),
    options: optionsWithCount,
  };
};

export const recordVote = async (
  userId: number,
  topicId: number,
  optionId: number
): Promise<Vote> => {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { options: true },
  });

  if (!topic) {
    throw new Error("主題不存在。");
  }

  const now = new Date();
  if (topic.startAt > now) {
    throw new Error("投票尚未開始");
  }
  if (topic.endAt < now) {
    throw new Error("投票已結束");
  }

  const existingVote = await prisma.vote.findFirst({
    where: {
      userId: userId,
      topicId: topicId,
    },
  });

  if (existingVote) {
    throw new Error("你已經投過票了。");
  }

  const option = topic.options.find((opt) => opt.id === optionId);
  if (!option) {
    throw new Error("選項不存在。");
  }

  const vote = await prisma.vote.create({
    data: {
      userId: userId,
      topicId: topicId,
      optionId: optionId,
    },
  });

  return vote;
};

export const deleteTopic = async (
  topicId: number,
  userId: number
): Promise<void> => {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    select: { creatorId: true },
  });

  if (!topic) {
    throw new Error("找不到該主題。");
  }

  if (topic.creatorId !== userId) {
    throw new Error("沒有權限刪除此主題。");
  }

  await prisma.topic.delete({
    where: { id: topicId },
  });
};

export const updateTopic = async (
  topicId: number,
  userId: number,
  updateData: UpdateTopicInput
): Promise<TopicWithRelations> => {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { options: true },
  });

  if (!topic) {
    throw new Error("找不到該主題。");
  }

  if (topic.creatorId !== userId) {
    throw new Error("沒有權限修改此主題。");
  }

  if (topic.startAt <= new Date()) {
    throw new Error("該主題已非預告中，無法修改。");
  }

  if (updateData.options && updateData.options.length > 0) {
    await prisma.$transaction([
      prisma.option.deleteMany({
        where: { topicId: topic.id },
      }),
      prisma.option.createMany({
        data: updateData.options.map((option) => ({
          optionText: option.optionText,
          topicId: topic.id,
        })),
      }),
    ]);
  }

  return prisma.topic.update({
    where: { id: topicId },
    data: {
      title: updateData.title,
      description: updateData.description,
      startAt: updateData.startAt,
      endAt: updateData.endAt,
    },
    include: { options: true },
  });
};
