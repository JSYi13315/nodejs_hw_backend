// 從資料庫中取出的完整使用者資料
export interface User {
  id: number;
  nickname: string;
  email: string;
  password?: string; // 註：因為不回傳給前端，所以設為可選
  createdAt: Date;
  updatedAt: Date;
}

// 註冊時 API 接收的資料
export interface UserRegisterInput {
  email: string;
  password: string;
  nickname: string;
}

// 登入時 API 接收的資料
export interface UserLoginInput {
  email: string;
  password: string;
}

// API 回傳給前端的使用者資料（刻意不含密碼）
export interface UserResponse {
  id: number;
  nickname: string;
  email: string;
  createdAt: Date;
}
