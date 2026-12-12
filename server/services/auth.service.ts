import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import { createError } from "h3";
import {
  clearSessionToken,
  findPasswordHashByUsername,
  findValidUserByToken,
  updateSessionToken,
  type UserSessionRow,
} from "../repositories/auth.repository";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days, matching DB interval

export async function verifySession(token: string | undefined): Promise<UserSessionRow> {
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }

  const user = await findValidUserByToken(token);
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }

  return user;
}

export async function authenticateUser(username?: string, password?: string): Promise<string> {
  if (!username || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: "Username and password are required",
    });
  }

  const passwordHash = await findPasswordHashByUsername(username);
  if (!passwordHash) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid username or password",
    });
  }

  let valid = false;
  try {
    valid = await argon2.verify(passwordHash, password);
  } catch {
    throw createError({
      statusCode: 500,
      statusMessage: "Invalid password hash format",
    });
  }

  if (!valid) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid username or password",
    });
  }

  const token = randomBytes(32).toString("base64url");
  await updateSessionToken(username, token);
  return token;
}

export async function logoutUser(token: string | undefined): Promise<void> {
  if (token) {
    await clearSessionToken(token);
  }
}
