import { pool } from "../utils/db";
import type { WeeklyAim, YearlyAim } from "../utils/types";

export async function findYearlyAim(year: number): Promise<YearlyAim | null> {
  const result = await pool.query<YearlyAim>(
    `
      SELECT year, content
      FROM yearlyaim
      WHERE year = $1
    `,
    [year],
  );
  return result.rows[0] ?? null;
}

export async function upsertYearlyAim(year: number, content: string): Promise<YearlyAim> {
  const result = await pool.query<YearlyAim>(
    `
      INSERT INTO yearlyaim (year, content)
      VALUES ($1, $2)
      ON CONFLICT (year)
      DO UPDATE SET content = EXCLUDED.content
      RETURNING year, content
    `,
    [year, content],
  );
  return result.rows[0]!;
}

export async function updateYearlyAimRow(year: number, content: string): Promise<YearlyAim | null> {
  const result = await pool.query<YearlyAim>(
    `
      UPDATE yearlyaim
      SET content = $1
      WHERE year = $2
      RETURNING year, content
    `,
    [content, year],
  );
  return result.rows[0] ?? null;
}

export async function findWeeklyAimsByYear(year: number): Promise<WeeklyAim[]> {
  const result = await pool.query<WeeklyAim>(
    `
      SELECT id, weeknum, year, aims
      FROM weeklyaim
      WHERE year = $1
      ORDER BY weeknum ASC
    `,
    [year],
  );
  return result.rows;
}

export async function findWeeklyAimByYearAndWeek(year: number, weeknum: number): Promise<WeeklyAim | null> {
  const result = await pool.query<WeeklyAim>(
    `
      SELECT id, weeknum, year, aims
      FROM weeklyaim
      WHERE year = $1 AND weeknum = $2
      ORDER BY id DESC
      LIMIT 1
    `,
    [year, weeknum],
  );
  return result.rows[0] ?? null;
}

export async function insertWeeklyAimRow(year: number, weeknum: number, aims: string): Promise<WeeklyAim> {
  const result = await pool.query<WeeklyAim>(
    `
      INSERT INTO weeklyaim (weeknum, aims, year)
      VALUES ($1, $2, $3)
      RETURNING id, weeknum, year, aims
    `,
    [weeknum, aims, year],
  );
  return result.rows[0]!;
}

export async function updateWeeklyAimRow(id: string | number, aims: string): Promise<WeeklyAim | null> {
  const result = await pool.query<WeeklyAim>(
    `
      UPDATE weeklyaim
      SET aims = $1
      WHERE id = $2
      RETURNING id, weeknum, year, aims
    `,
    [aims, id],
  );
  return result.rows[0] ?? null;
}
