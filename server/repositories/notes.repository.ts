import { pool2 } from "../utils/db";

export interface NoteRow {
  id: string;
  title: string;
  category: string;
  content: string;
  study_source_id?: string | null;
  last_edited_date?: string;
}

export interface ListNotesParams {
  page: number;
  limit: number;
  search: string;
  bookId: string;
}

export async function findNotesPaginated(
  params: ListNotesParams,
): Promise<{ items: NoteRow[]; total: number }> {
  const { page, limit, search, bookId } = params;
  const offset = (page - 1) * limit;
  const bookFilter = bookId ? "AND study_source_id = $2" : "";
  const paginationStart = bookId ? 3 : 2;
  const queryParams = bookId
    ? [search, bookId, limit, offset]
    : [search, limit, offset];

  const [result, countResult] = await Promise.all([
    pool2.query<NoteRow>(
      `
        SELECT
          id,
          title,
          category,
          content,
          study_source_id,
          last_edited_date
        FROM notes
        WHERE (
          $1 = ''
          OR title ILIKE '%' || $1 || '%'
          OR content ILIKE '%' || $1 || '%'
        )
        ${bookFilter}
        ORDER BY last_edited_date DESC NULLS LAST
        LIMIT $${paginationStart} OFFSET $${paginationStart + 1}
      `,
      queryParams,
    ),
    pool2.query<{ total: number }>(
      `
        SELECT COUNT(*)::INTEGER AS total
        FROM notes
        WHERE (
          $1 = ''
          OR title ILIKE '%' || $1 || '%'
          OR content ILIKE '%' || $1 || '%'
        )
        ${bookFilter}
      `,
      bookId ? [search, bookId] : [search],
    ),
  ]);

  return {
    items: result.rows,
    total: countResult.rows[0]?.total ?? 0,
  };
}

export async function findNoteById(id: string): Promise<NoteRow | null> {
  const result = await pool2.query<NoteRow>(
    `
      SELECT
        id,
        title,
        category,
        content,
        study_source_id,
        last_edited_date
      FROM notes
      WHERE id = $1
    `,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function insertNoteRow(data: {
  title: string;
  category: string;
  content: string;
  bookId?: string;
}): Promise<NoteRow> {
  const bookId = data.bookId?.trim() || "";
  const bookColumn = bookId ? ", study_source_id" : "";
  const bookValue = bookId ? ", $4" : "";
  const values = bookId
    ? [data.title, data.category, data.content, bookId]
    : [data.title, data.category, data.content];

  const result = await pool2.query<NoteRow>(
    `
      INSERT INTO notes (
        title,
        category,
        content${bookColumn}
      )
      VALUES ($1, $2, $3${bookValue})
      RETURNING
        id,
        title,
        category,
        content,
        study_source_id,
        last_edited_date
    `,
    values,
  );
  return result.rows[0]!;
}

export async function updateNoteRow(
  id: string,
  title: string,
  content: string,
): Promise<NoteRow | null> {
  const result = await pool2.query<NoteRow>(
    `
      UPDATE notes
      SET
        title = $1,
        content = $2,
        last_edited_date = NOW()
      WHERE id = $3
      RETURNING id, title, category, content, study_source_id, last_edited_date
    `,
    [title, content, id],
  );
  return result.rows[0] ?? null;
}

export async function deleteNoteRow(id: string): Promise<boolean> {
  const result = await pool2.query(
    `
      DELETE FROM notes
      WHERE id = $1
    `,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
}
