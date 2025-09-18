import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/index.js";
import type { AuthenticatedRequest } from "../interfaces/index.js";

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  const token = authHeader?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Token is missing." });
  }

  try {
    const decoded = verifyToken(token);

    // 如果 token 無效，decoded 會是 null，會被下面這個 if 捕捉
    if (!decoded) {
      return res.status(403).json({ message: "Invalid or expired token." });
    }

    req.user = { id: decoded.userId };
    next();
  } catch (error) {
    // 捕捉所有 verifyToken 拋出的錯誤，例如 JWT 過期
    return res.status(403).json({ message: "Invalid or expired token." });
  }
};
