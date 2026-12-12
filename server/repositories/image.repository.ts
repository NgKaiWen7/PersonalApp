import type { PoolClient } from "pg";
import { pool2 } from "../utils/db";

export interface ImageRow {
  extension: string;
  mime_type: string;
}

export async function findImageMetadataById(id: string): Promise<ImageRow | null> {
  const result = await pool2.query<ImageRow>(
    `
      SELECT extension, mime_type
      FROM images
      WHERE id = $1
    `,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function insertImageRow(
  client: PoolClient,
  data: {
    extension: string;
    mimeType: string;
    fileSize: number;
    noteId: string;
  },
): Promise<string> {
  const result = await client.query<{ id: string }>(
    `
      INSERT INTO images (
        extension,
        mime_type,
        file_size,
        notes_id
      )
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `,
    [data.extension, data.mimeType, data.fileSize, data.noteId],
  );
  return result.rows[0]!.id;
}
