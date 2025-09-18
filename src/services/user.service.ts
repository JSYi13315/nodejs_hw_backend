import {
  prisma,
  hashPassword,
  comparePassword,
  generateToken,
} from "../utils/index.js";
import type { UserRegisterInput } from "../interfaces/user.interface.js";

export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const findUserById = async (id: number) => {
  return prisma.user.findUnique({
    where: { id },
  });
};

export const createUser = async (data: UserRegisterInput) => {
  const hashedPassword = await hashPassword(data.password);
  return prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      nickname: data.nickname,
    },
  });
};

export const loginUser = async (email: string, password: string) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error("無效的電子郵件或密碼");
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new Error("無效的電子郵件或密碼");
  }

  const token = generateToken(user.id);
  return token;
};
