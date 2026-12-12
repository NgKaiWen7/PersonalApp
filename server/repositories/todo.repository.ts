import { pool } from "../utils/db";

export interface TodoRow {
  uuid: string;
  title: string;
  description: string;
  date: string;
}

export async function findTodosByDate(date: string): Promise<TodoRow[]> {
  const result = await pool.query<TodoRow>(
    `
      SELECT uuid, title, description, date::text AS date
      FROM todo
      WHERE date = $1
    `,
    [date],
  );
  return result.rows;
}

export async function findTodosInRange(startDate: string, endDate: string): Promise<TodoRow[]> {
  const result = await pool.query<TodoRow>(
    `
      SELECT uuid, title, description, date::text AS date
      FROM todo
      WHERE date >= $1 AND date <= $2
      ORDER BY date ASC
    `,
    [startDate, endDate],
  );
  return result.rows;
}

export async function upsertEmptyTodoByDate(date: string): Promise<TodoRow> {
  const result = await pool.query<TodoRow>(
    `
      INSERT INTO todo (title, description, date)
      VALUES ('', '', $1)
      ON CONFLICT (date)
      DO UPDATE SET title = todo.title
      RETURNING uuid, title, description, date::text AS date
    `,
    [date],
  );
  return result.rows[0]!;
}

export async function upsertTodoByDate(
  date: string,
  title: string,
  description: string,
): Promise<TodoRow> {
  const result = await pool.query<TodoRow>(
    `
      INSERT INTO todo (title, description, date)
      VALUES ($1, $2, $3)
      ON CONFLICT (date)
      DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description
      RETURNING uuid, title, description, date::text AS date
    `,
    [title, description, date],
  );
  return result.rows[0]!;
}

export async function updateTodoByUuid(
  uuid: string,
  title: string,
  description: string,
): Promise<TodoRow | null> {
  const result = await pool.query<TodoRow>(
    `
      UPDATE todo
      SET
        title = $1,
        description = $2
      WHERE uuid = $3
      RETURNING uuid, title, description, date::text AS date
    `,
    [title, description, uuid],
  );
  return result.rows[0] ?? null;
}
