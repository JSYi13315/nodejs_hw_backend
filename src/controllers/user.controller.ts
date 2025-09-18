import type { Request, Response } from "express";
import { registerSchema, loginSchema } from "../schemas/index.js";
import { userServices } from "../services/index.js";
import type { AuthenticatedRequest } from "../interfaces/index.js";

export const register = async (req: Request, res: Response) => {
  const validation = registerSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      error: "資料驗證失敗",
      details: validation.error.issues,
    });
  }
  try {
    const userData = validation.data;

    const existingUser = await userServices.findUserByEmail(userData.email);
    if (existingUser) {
      return res
        .status(400)
        .json({ error: "註冊失敗", message: "該電子郵件已被註冊。" });
    }

    const newUser = await userServices.createUser(userData);
    const token = await userServices.loginUser(
      userData.email,
      userData.password
    );

    res.status(201).json({ message: "使用者註冊成功", token });
  } catch (error) {
    res.status(500).json({ error: "內部伺服器錯誤" });
  }
};

export const login = async (req: Request, res: Response) => {
  const validation = loginSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      error: "資料驗證失敗",
      details: validation.error.issues,
    });
  }
  try {
    const { email, password } = validation.data;
    const token = await userServices.loginUser(email, password);
    res.status(200).json({ message: "登入成功", token });
  } catch (error) {
    if (error instanceof Error && error.message === "無效的電子郵件或密碼") {
      return res.status(401).json({
        error: "登入失敗",
        message: error.message,
      });
    }
    res.status(500).json({ error: "內部伺服器錯誤" });
  }
};

export const getProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const decodedUser = req.user!;
    const user = await userServices.findUserById(decodedUser.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error." });
  }
};
