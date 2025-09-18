// 選項的資料結構 (用於建立投票時，從前端接收)
export interface OptionData {
  optionText: string;
}

// 建立投票時，從前端接收的資料結構
export interface CreateTopicInput {
  title: string;
  description?: string | null;
  options: OptionData[];
  startAt: Date;
  endAt: Date;
}

export type UpdateTopicInput = Partial<CreateTopicInput>;

// 投票主題的完整資料結構 (從後端資料庫回傳的)
export interface Topic {
  id: number;
  title: string;
  description: string | null;
  creatorId: number;
  startAt: Date;
  endAt: Date;
  createdAt: Date;
  updatedAt: Date;
  options: Option[];
}

export interface TopicWithStatus extends Topic {
  status: "pending" | "active" | "finished";
}

export type TopicWithRelations = Topic & { options: Option[] };

// 選項的完整資料結構 (從後端資料庫回傳的)
export interface Option {
  id: number;
  topicId: number;
  optionText: string;
  createdAt: Date;
  updatedAt: Date;
}

// 投票紀錄的完整資料結構 (從後端資料庫回傳的)
export interface Vote {
  id: number;
  userId: number;
  topicId: number;
  optionId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetTopicsOptions {
  page?: number;
  limit?: number;
  where?: object;
  orderBy?: object;
}

export interface PaginatedResult<T> {
  data: T[]; // 當前頁的資料列表
  metadata: {
    currentPage: number;
    isFirstPage: boolean;
    isLastPage: boolean;
    pageCount: number;
    totalCount: number;
  };
}
