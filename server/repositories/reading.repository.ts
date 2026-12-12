import type { PoolClient } from "pg";
import { pool2 } from "../utils/db";
import type { BookListItem, SummaryCard } from "../utils/types";

export async function findAllReadings(): Promise<BookListItem[]> {
  const result = await pool2.query<BookListItem>(
    `
      SELECT
        id,
        title,
        category,
        status,
        last_read::text AS last_read,
        description,
        source,
        created_at
      FROM study_source
      ORDER BY created_at DESC NULLS LAST, title ASC
    `,
  );
  return result.rows;
}

export async function findReadingById(id: string): Promise<BookListItem | null> {
  const result = await pool2.query<BookListItem>(
    `
      SELECT
        id,
        title,
        category,
        status,
        last_read::text AS last_read,
        description,
        source,
        created_at
      FROM study_source
      WHERE id = $1
    `,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function findReadingSourceById(id: string): Promise<string | null> {
  const result = await pool2.query<{ source: string | null }>(
    `
      SELECT source
      FROM study_source
      WHERE id = $1
    `,
    [id],
  );
  return result.rows[0]?.source ?? null;
}

export async function countOtherReadingsUsingSource(
  client: PoolClient,
  source: string,
  excludeId: string,
): Promise<number> {
  const result = await client.query<{ total: number }>(
    `
      SELECT COUNT(*)::INTEGER AS total
      FROM study_source
      WHERE source = $1 AND id <> $2
    `,
    [source, excludeId],
  );
  return result.rows[0]?.total ?? 0;
}

export async function insertReadingRow(data: {
  title: string;
  categories: string[];
  status: string;
  lastRead: string | null;
  description: string;
  source: string | null;
}): Promise<BookListItem> {
  const result = await pool2.query<BookListItem>(
    `
      INSERT INTO study_source (
        title,
        category,
        status,
        last_read,
        description,
        source
      )
      VALUES ($1, $2::text[], $3, $4, $5, $6)
      RETURNING
        id,
        title,
        category,
        status,
        last_read::text AS last_read,
        description,
        source,
        created_at
    `,
    [
      data.title,
      data.categories,
      data.status,
      data.lastRead,
      data.description,
      data.source,
    ],
  );
  return result.rows[0]!;
}

export async function updateReadingRow(
  id: string,
  data: {
    title: string;
    categories: string[];
    status: string;
    lastRead: string | null;
    description: string;
    source?: string | null;
  },
): Promise<BookListItem | null> {
  if (data.source !== undefined) {
    const result = await pool2.query<BookListItem>(
      `
        UPDATE study_source SET
          title = $1,
          category = $2::text[],
          status = $3,
          last_read = $4,
          description = $5,
          source = $6
        WHERE id = $7
        RETURNING
          id,
          title,
          category,
          status,
          last_read::text AS last_read,
          description,
          source,
          created_at
      `,
      [
        data.title,
        data.categories,
        data.status,
        data.lastRead,
        data.description,
        data.source,
        id,
      ],
    );
    return result.rows[0] ?? null;
  }

  const result = await pool2.query<BookListItem>(
    `
      UPDATE study_source SET
        title = $1,
        category = $2::text[],
        status = $3,
        last_read = $4,
        description = $5
      WHERE id = $6
      RETURNING
        id,
        title,
        category,
        status,
        last_read::text AS last_read,
        description,
        source,
        created_at
    `,
    [
      data.title,
      data.categories,
      data.status,
      data.lastRead,
      data.description,
      id,
    ],
  );
  return result.rows[0] ?? null;
}

export async function deleteReadingRow(
  client: PoolClient,
  id: string,
): Promise<{ deleted: boolean; source: string | null }> {
  const result = await client.query<{ source: string | null }>(
    `
      DELETE FROM study_source
      WHERE id = $1
      RETURNING source
    `,
    [id],
  );
  if (result.rowCount === 0) {
    return { deleted: false, source: null };
  }
  return { deleted: true, source: result.rows[0]?.source ?? null };
}

export async function findReadingMemoryCardsPaginated(params: {
  bookId: string;
  pattern: string;
  limit: number;
  offset: number;
}): Promise<{ items: SummaryCard[]; total: number }> {
  const { bookId, pattern, limit, offset } = params;

  const [result, countResult] = await Promise.all([
    pool2.query<SummaryCard>(
      `
        SELECT
          id AS uuid,
          raw_text AS content,
          card_path AS image_path
        FROM chunks
        WHERE chunks.book_id = $1
          AND chunks.card_path IS NOT NULL
          AND chunks.raw_text ILIKE $2
          AND chunks.level > 0
        ORDER BY chunks.level ASC
        LIMIT $3 OFFSET $4
      `,
      [bookId, pattern, limit, offset],
    ),
    pool2.query<{ total: string }>(
      `
        SELECT COUNT(*) AS total
        FROM chunks
        WHERE chunks.book_id = $1
          AND chunks.card_path IS NOT NULL
          AND chunks.raw_text ILIKE $2
          AND chunks.level > 0
      `,
      [bookId, pattern],
    ),
  ]);

  return {
    items: result.rows,
    total: Number(countResult.rows[0]?.total ?? 0),
  };
}
