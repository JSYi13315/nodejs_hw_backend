import { z } from "zod";

// 驗證單一投票的 schema
export const voteSchema = z.object({
  optionId: z.number().int("選項 ID 必須是整數").positive("選項 ID 必須是正數"),
});

// 驗證建立新投票主題的 schema
export const createTopicSchema = z
  .object({
    title: z.string().min(1, "標題不能為空"),
    description: z.string().optional().nullable(),
    options: z
      .array(
        z.object({
          optionText: z.string().min(1, "選項內容不能為空"),
        })
      )
      .min(2, "一個投票主題至少需要兩個選項"),
    startAt: z.string().transform((str) => new Date(str)),
    endAt: z
      .string()
      .transform((str) => new Date(str))
      .refine((val) => val > new Date(), {
        message: "結束時間必須晚於當前時間。",
        path: ["endAt"],
      }),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: "結束時間必須晚於開始時間",
    path: ["endAt"],
  });

const baseUpdateSchema = z
  .object({
    title: z.string().min(1, "標題不能為空"),
    description: z.string().optional().nullable(),
    options: z
      .array(
        z.object({
          optionText: z.string().min(1, "選項內容不能為空"),
        })
      )
      .min(2, "一個投票主題至少需要兩個選項"),
    startAt: z.string().transform((str) => new Date(str)),
    endAt: z.string().transform((str) => new Date(str)),
  })
  .refine(
    (data) => {
      if (data.startAt && data.endAt) {
        return data.endAt > data.startAt;
      }
      return true;
    },
    {
      message: "結束時間必須晚於開始時間",
      path: ["endAt"],
    }
  );

export const updateTopicSchema = baseUpdateSchema.partial();

// 驗證查詢參數的 schema
export const getTopicsQuerySchema = z
  .object({
    status: z.enum(["pending", "active", "finished"]).optional(),
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val) : undefined)),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val) : undefined)),
  })
  .optional();
