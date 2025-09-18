import bcrypt from "bcrypt";

const saltRounds = 10;

export const hashPassword = async (
  plainTextPassword: string
): Promise<string> => {
  return bcrypt.hash(plainTextPassword, saltRounds);
};

export const comparePassword = async (
  plainTextPassword: string,
  hashedPassword: string
): Promise<boolean> => {
  return bcrypt.compare(plainTextPassword, hashedPassword);
};
