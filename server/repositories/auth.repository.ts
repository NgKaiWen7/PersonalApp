import { pool } from "../utils/db";

export interface UserSessionRow {
  id: number;
  username: string;
}

export async function findValidUserByToken(token: string): Promise<UserSessionRow | null> {
  const result = await pool.query<UserSessionRow>(
    `
      SELECT id, username
      FROM users
      WHERE token = $1
        AND validated_date > NOW() - INTERVAL '30 days'
    `,
    [token],
  );
  return result.rows[0] ?? null;
}

export async function findPasswordHashByUsername(username: string): Promise<string | null> {
  const result = await pool.query<{ password_hash: string }>(
    `
      SELECT password_hash
      FROM users
      WHERE username = $1
    `,
    [username],
  );
  return result.rows[0]?.password_hash ?? null;
}

export async function updateSessionToken(username: string, token: string): Promise<void> {
  await pool.query(
    `
      UPDATE users
      SET token = $1,
          validated_date = NOW()
      WHERE username = $2
    `,
    [token, username],
  );
}

export async function clearSessionToken(token: string): Promise<void> {
  await pool.query(
    `
      UPDATE users
      SET token = NULL
      WHERE token = $1
    `,
    [token],
  );
}
