import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("無效的電子郵件格式"),
  password: z.string().min(1, "密碼不能為空"),
});

export const registerSchema = z.object({
  email: z.string().email("無效的電子郵件格式"),
  password: z.string().min(8, "密碼至少需要8個字元"),
  nickname: z.string().min(1, "暱稱不能為空"),
});
